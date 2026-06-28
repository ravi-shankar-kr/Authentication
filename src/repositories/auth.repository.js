import { Business, User, RefreshToken, EmailVerification, PasswordReset, Session, LoginHistory } from "../models/index.js";
import { BaseRepository } from "./base.repository.js";

export class AuthRepository {
  constructor() {
    this.business = new BaseRepository(Business);
    this.user = new BaseRepository(User);
    this.refreshToken = new BaseRepository(RefreshToken);
    this.emailVerification = new BaseRepository(EmailVerification);
    this.passwordReset = new BaseRepository(PasswordReset);
    this.session = new BaseRepository(Session);
    this.loginHistory = new BaseRepository(LoginHistory);
  }

  findUserForLogin(email, businessId) {
    return User.findOne({ email: email.toLowerCase(), businessId, deletedAt: null }).select("+password").populate("roles");
  }

  findUserByEmail(email) {
    return User.findOne({ email: email.toLowerCase(), deletedAt: null }).select("+password").populate("roles");
  }
}
