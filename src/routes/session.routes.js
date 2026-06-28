import { Router } from "express";
import { SessionController } from "../controllers/session.controller.js";
import { authMiddleware } from "../middlewares/auth.middleware.js";
import { requirePermissions } from "../middlewares/rbac.middleware.js";
import { PERMISSIONS } from "../constants/roles.js";
import { wrap } from "../lib/wrapAsyncRoute.js";

const router = Router();
const controller = new SessionController();

router.use(authMiddleware);
router.get("/", requirePermissions(PERMISSIONS.SESSION_READ), wrap(controller.list));
router.delete("/:sessionId", requirePermissions(PERMISSIONS.SESSION_DELETE), wrap(controller.revoke));

export default router;
