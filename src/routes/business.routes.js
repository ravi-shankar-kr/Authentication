import { Router } from "express";
import { BusinessController } from "../controllers/business.controller.js";
import { authMiddleware } from "../middlewares/auth.middleware.js";
import { requirePermissions } from "../middlewares/rbac.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import { PERMISSIONS } from "../constants/roles.js";
import { updateBusinessSchema } from "../validators/business.validation.js";
import { wrap } from "../lib/wrapAsyncRoute.js";

const router = Router();
const controller = new BusinessController();

router.use(authMiddleware);
router.get("/profile", requirePermissions(PERMISSIONS.BUSINESS_READ), wrap(controller.profile));
router.patch("/profile", requirePermissions(PERMISSIONS.BUSINESS_UPDATE), validate(updateBusinessSchema), wrap(controller.updateProfile));

export default router;
