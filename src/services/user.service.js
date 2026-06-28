import { UserRepository } from "../repositories/user.repository.js";
import { Role } from "../models/index.js";
import { EmailService } from "./email.service.js";
import { AuthRepository } from "../repositories/auth.repository.js";
import { ApiError } from "../utils/ApiError.js";
import { addDays, generateRawToken, hashToken } from "../utils/crypto.js";

export class UserService {
  constructor() {
    this.userRepository = new UserRepository();
    this.authRepository = new AuthRepository();
    this.emailService = new EmailService();
  }

  async createEmployee({ businessId, actorId, payload }) {
    const roles = await Role.find({ _id: { $in: payload.roles }, businessId, isActive: true });
    if (roles.length !== payload.roles.length) throw new ApiError(400, "One or more roles are invalid");

    const user = await this.userRepository.create({
      businessId,
      name: payload.name,
      email: payload.email,
      roles: payload.roles,
      invitedBy: actorId,
      isActive: false,
      isEmailVerified: true,
    });

    const rawToken = generateRawToken();
    await this.authRepository.passwordReset.create({ userId: user._id, tokenHash: hashToken(rawToken), expiresAt: addDays(2) });
    await this.emailService.sendInvitationEmail(user.email, rawToken);
    return user.toSafeObject();
  }

  listUsers(businessId) {
    return this.userRepository.findActiveByBusiness(businessId);
  }

  async getUser(id, businessId) {
    const user = await this.userRepository.findByIdInBusiness(id, businessId);
    if (!user) throw new ApiError(404, "User not found");
    return user;
  }

  async updateUser(id, businessId, payload) {
    if (payload.roles?.length) {
      const roles = await Role.find({ _id: { $in: payload.roles }, businessId, isActive: true });
      if (roles.length !== payload.roles.length) throw new ApiError(400, "One or more roles are invalid");
    }
    const user = await this.userRepository.updateOne({ _id: id, businessId, deletedAt: null }, payload);
    if (!user) throw new ApiError(404, "User not found");
    return user.toSafeObject();
  }

  async suspendUser(id, businessId) {
    const user = await this.userRepository.updateOne({ _id: id, businessId, deletedAt: null }, { isSuspended: true, isActive: false });
    if (!user) throw new ApiError(404, "User not found");
    return user.toSafeObject();
  }

  async activateUser(id, businessId) {
    const user = await this.userRepository.updateOne({ _id: id, businessId, deletedAt: null }, { isSuspended: false, isActive: true });
    if (!user) throw new ApiError(404, "User not found");
    return user.toSafeObject();
  }

  async softDeleteUser(id, businessId) {
    const user = await this.userRepository.updateOne({ _id: id, businessId, deletedAt: null }, { deletedAt: new Date(), isActive: false });
    if (!user) throw new ApiError(404, "User not found");
    return user.toSafeObject();
  }
}
