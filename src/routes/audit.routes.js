import { Router } from "express";
import { AuditController } from "../controllers/audit.controller.js";
import { authMiddleware } from "../middlewares/auth.middleware.js";
import { requirePermissions } from "../middlewares/rbac.middleware.js";
import { PERMISSIONS } from "../constants/roles.js";
import { wrap } from "../lib/wrapAsyncRoute.js";

const router = Router();
const controller = new AuditController();

router.use(authMiddleware);
router.get("/", requirePermissions(PERMISSIONS.AUDIT_READ), wrap(controller.list));

export default router;
