import { Router } from "express";
import { AuthController } from "../controllers/auth.controller.js";
import { authMiddleware } from "../middlewares/auth.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import { authRateLimiter } from "../middlewares/rateLimit.middleware.js";
import { wrap } from "../lib/wrapAsyncRoute.js";
import { changePasswordSchema, forgotPasswordSchema, loginSchema, registerSchema, resendVerificationSchema, resetPasswordSchema } from "../validators/auth.validation.js";

const router = Router();
const controller = new AuthController();

router.post("/register", authRateLimiter, validate(registerSchema), wrap(controller.register));
router.get("/verify-email", wrap(controller.verifyEmail));
router.post("/resend-verification", authRateLimiter, validate(resendVerificationSchema), wrap(controller.resendVerification));
router.post("/login", authRateLimiter, validate(loginSchema), wrap(controller.login));
router.post("/refresh-token", authRateLimiter, wrap(controller.refreshToken));
router.post("/logout", wrap(controller.logout));
router.post("/logout-all", authMiddleware, wrap(controller.logoutAll));
router.post("/forgot-password", authRateLimiter, validate(forgotPasswordSchema), wrap(controller.forgotPassword));
router.post("/reset-password", authRateLimiter, validate(resetPasswordSchema), wrap(controller.resetPassword));
router.post("/change-password", authMiddleware, validate(changePasswordSchema), wrap(controller.changePassword));

export default router;
