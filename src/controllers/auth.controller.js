import { AuthService } from "../services/auth.service.js";
import { ApiResponse } from "../utils/ApiResponse.js";

export class AuthController {
  constructor() {
    this.authService = new AuthService();
  }

  register = async (req, res) => {
    const data = await this.authService.registerBusinessAdmin(req.body);
    res.status(201).json(new ApiResponse(201, data, "Business admin registered. Please verify email."));
  };

  verifyEmail = async (req, res) => {
    const user = await this.authService.verifyEmail(req.query.token);
    res.status(200).json(new ApiResponse(200, { user }, "Email verified successfully"));
  };

  resendVerification = async (req, res) => {
    await this.authService.resendVerification(req.body.email);
    res.status(200).json(new ApiResponse(200, null, "Verification email sent if account exists"));
  };

  login = async (req, res) => {
    const data = await this.authService.login({ ...req.body, req });
    res.status(200).json(new ApiResponse(200, data, "Login successful"));
  };

  refreshToken = async (req, res) => {
    const refreshToken = req.body.refreshToken || req.cookies?.refreshToken;
    const data = await this.authService.refreshToken(refreshToken);
    res.status(200).json(new ApiResponse(200, data, "Token refreshed"));
  };

  logout = async (req, res) => {
    await this.authService.logout(req.body.refreshToken || req.cookies?.refreshToken);
    res.status(200).json(new ApiResponse(200, null, "Logout successful"));
  };

  logoutAll = async (req, res) => {
    await this.authService.logoutAll(req.user._id);
    res.status(200).json(new ApiResponse(200, null, "Logged out from all devices"));
  };

  forgotPassword = async (req, res) => {
    await this.authService.forgotPassword(req.body.email);
    res.status(200).json(new ApiResponse(200, null, "Reset email sent if account exists"));
  };

  resetPassword = async (req, res) => {
    await this.authService.resetPassword(req.body.token, req.body.password);
    res.status(200).json(new ApiResponse(200, null, "Password reset successfully"));
  };

  changePassword = async (req, res) => {
    await this.authService.changePassword(req.user._id, req.body.oldPassword, req.body.newPassword);
    res.status(200).json(new ApiResponse(200, null, "Password changed successfully"));
  };
}
