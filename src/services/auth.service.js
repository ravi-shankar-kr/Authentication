import mongoose from "mongoose";
import { AuthRepository } from "../repositories/auth.repository.js";
import { RbacService } from "./rbac.service.js";
import { EmailService } from "./email.service.js";
import { TokenService } from "./token.service.js";
import { ApiError } from "../utils/ApiError.js";
import { addDays, addMinutes, generateRawToken, hashToken } from "../utils/crypto.js";
import { SYSTEM_ROLES } from "../constants/roles.js";

export class AuthService {
  constructor() {
    this.authRepository = new AuthRepository();
    this.rbacService = new RbacService();
    this.emailService = new EmailService();
    this.tokenService = new TokenService();
  }

  async registerBusinessAdmin(payload) {
    const mongoSession = await mongoose.startSession();
    mongoSession.startTransaction();
    try {
      const [business] = await this.authRepository.business.model.create([
        { name: payload.businessName, email: payload.businessEmail, phone: payload.phone, address: payload.address },
      ], { session: mongoSession });

      await this.rbacService.createDefaultRolesForBusiness(business._id);
      const adminRole = await this.authRepository.business.model.db.model("Role").findOne({ businessId: business._id, key: SYSTEM_ROLES.ADMIN });

      const [user] = await this.authRepository.user.model.create([
        {
          businessId: business._id,
          name: payload.name,
          email: payload.email,
          password: payload.password,
          roles: [adminRole._id],
          isActive: false,
          isEmailVerified: false,
        },
      ], { session: mongoSession });

      business.ownerId = user._id;
      await business.save({ session: mongoSession });

      const rawToken = generateRawToken();
      await this.authRepository.emailVerification.model.create([
        { userId: user._id, tokenHash: hashToken(rawToken), expiresAt: addDays(1) },
      ], { session: mongoSession });

      await mongoSession.commitTransaction();
      await this.emailService.sendVerificationEmail(user.email, rawToken);
      return { business, user: user.toSafeObject() };
    } catch (error) {
      await mongoSession.abortTransaction();
      if (error.code === 11000) throw new ApiError(409, "Business or user already exists");
      throw error;
    } finally {
      mongoSession.endSession();
    }
  }

  async verifyEmail(token) {
    const record = await this.authRepository.emailVerification.findOne({ tokenHash: hashToken(token), usedAt: null });
    if (!record || record.expiresAt < new Date()) throw new ApiError(400, "Invalid or expired verification token");

    const user = await this.authRepository.user.updateById(record.userId, { isEmailVerified: true, isActive: true });
    record.usedAt = new Date();
    await record.save();
    return user.toSafeObject();
  }

  async resendVerification(email) {
    const user = await this.authRepository.findUserByEmail(email);
    if (!user) return true;
    if (user.isEmailVerified) throw new ApiError(400, "Email already verified");
    const rawToken = generateRawToken();
    await this.authRepository.emailVerification.create({ userId: user._id, tokenHash: hashToken(rawToken), expiresAt: addDays(1) });
    await this.emailService.sendVerificationEmail(user.email, rawToken);
    return true;
  }

  async login({ email, password, businessId, req }) {
    const user = await this.authRepository.findUserForLogin(email, businessId);
    if (!user) {
      await this.authRepository.loginHistory.create({ email, businessId, status: "failed", reason: "User not found", ipAddress: req.ip, userAgent: req.headers["user-agent"] });
      throw new ApiError(401, "Invalid credentials");
    }

    if (user.lockUntil && user.lockUntil > new Date()) throw new ApiError(423, "Account locked. Try again later");
    if (!user.isEmailVerified) throw new ApiError(403, "Please verify your email first");
    if (!user.isActive || user.isSuspended || user.deletedAt) throw new ApiError(403, "Account is inactive or suspended");

    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      user.failedLoginAttempts += 1;
      if (user.failedLoginAttempts >= 5) user.lockUntil = addMinutes(15);
      await user.save();
      await this.authRepository.loginHistory.create({ userId: user._id, businessId: user.businessId, email, status: "failed", reason: "Wrong password", ipAddress: req.ip, userAgent: req.headers["user-agent"] });
      throw new ApiError(401, "Invalid credentials");
    }

    user.failedLoginAttempts = 0;
    user.lockUntil = undefined;
    await user.save();

    const session = await this.authRepository.session.create({ userId: user._id, businessId: user.businessId, ipAddress: req.ip, userAgent: req.headers["user-agent"] });
    const permissions = await this.rbacService.getPermissionKeysByRoleIds(user.roles.map((role) => role._id));
    const accessToken = this.tokenService.generateAccessToken(user, permissions);
    const refreshToken = this.tokenService.generateRefreshToken({ sub: user._id.toString(), sessionId: session._id.toString() });
    const refreshTokenDoc = await this.authRepository.refreshToken.create({ userId: user._id, sessionId: session._id, tokenHash: hashToken(refreshToken), expiresAt: addDays(7) });

    await this.authRepository.loginHistory.create({ userId: user._id, businessId: user.businessId, email, status: "success", ipAddress: req.ip, userAgent: req.headers["user-agent"] });
    return { accessToken, refreshToken, refreshTokenId: refreshTokenDoc._id, user: user.toSafeObject(), permissions };
  }

  async refreshToken(oldRefreshToken) {
    let payload;
    try {
      payload = this.tokenService.verifyRefreshToken(oldRefreshToken);
    } catch {
      throw new ApiError(401, "Invalid refresh token");
    }
    const tokenHash = hashToken(oldRefreshToken);
    const storedToken = await this.authRepository.refreshToken.findOne({ tokenHash, revokedAt: null });
    if (!storedToken || storedToken.expiresAt < new Date()) throw new ApiError(401, "Refresh token expired or revoked");

    const user = await this.authRepository.user.model.findById(payload.sub).populate("roles");
    if (!user || !user.isActive || user.isSuspended) throw new ApiError(401, "User is not active");

    const permissions = await this.rbacService.getPermissionKeysByRoleIds(user.roles.map((role) => role._id));
    const accessToken = this.tokenService.generateAccessToken(user, permissions);
    const newRefreshToken = this.tokenService.generateRefreshToken({ sub: user._id.toString(), sessionId: payload.sessionId });
    storedToken.revokedAt = new Date();
    storedToken.replacedByTokenHash = hashToken(newRefreshToken);
    await storedToken.save();
    await this.authRepository.refreshToken.create({ userId: user._id, sessionId: payload.sessionId, tokenHash: hashToken(newRefreshToken), expiresAt: addDays(7) });
    await this.authRepository.session.updateById(payload.sessionId, { lastUsedAt: new Date() });
    return { accessToken, refreshToken: newRefreshToken };
  }

  async logout(refreshToken) {
    if (!refreshToken) return true;
    const tokenHash = hashToken(refreshToken);
    const storedToken = await this.authRepository.refreshToken.updateOne({ tokenHash }, { revokedAt: new Date() });
    if (storedToken?.sessionId) await this.authRepository.session.updateById(storedToken.sessionId, { isActive: false, revokedAt: new Date() });
    return true;
  }

  async logoutAll(userId) {
    await this.authRepository.refreshToken.model.updateMany({ userId, revokedAt: null }, { revokedAt: new Date() });
    await this.authRepository.session.model.updateMany({ userId, isActive: true }, { isActive: false, revokedAt: new Date() });
    return true;
  }

  async forgotPassword(email) {
    const user = await this.authRepository.findUserByEmail(email);
    if (!user) return true;
    const rawToken = generateRawToken();
    await this.authRepository.passwordReset.create({ userId: user._id, tokenHash: hashToken(rawToken), expiresAt: addMinutes(30) });
    await this.emailService.sendPasswordResetEmail(user.email, rawToken);
    return true;
  }

  async resetPassword(token, password) {
    const record = await this.authRepository.passwordReset.findOne({ tokenHash: hashToken(token), usedAt: null });
    if (!record || record.expiresAt < new Date()) throw new ApiError(400, "Invalid or expired reset token");
    const user = await this.authRepository.user.model.findById(record.userId).select("+password");
    user.password = password;
    user.isActive = true;
    await user.save();
    record.usedAt = new Date();
    await record.save();
    await this.logoutAll(user._id);
    return true;
  }

  async changePassword(userId, oldPassword, newPassword) {
    const user = await this.authRepository.user.model.findById(userId).select("+password");
    const isPasswordValid = await user.comparePassword(oldPassword);
    if (!isPasswordValid) throw new ApiError(400, "Old password is incorrect");
    user.password = newPassword;
    await user.save();
    await this.logoutAll(user._id);
    return true;
  }
}
