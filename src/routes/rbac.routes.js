import { Router } from "express";
import { RbacController } from "../controllers/rbac.controller.js";
import { authMiddleware } from "../middlewares/auth.middleware.js";
import { requirePermissions } from "../middlewares/rbac.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import { wrap } from "../lib/wrapAsyncRoute.js";
import { PERMISSIONS } from "../constants/roles.js";
import { assignPermissionsSchema, createPermissionSchema, createRoleSchema, updateRoleSchema } from "../validators/rbac.validation.js";

const router = Router();
const controller = new RbacController();

router.use(authMiddleware);
router.post("/roles", requirePermissions(PERMISSIONS.ROLE_CREATE), validate(createRoleSchema), wrap(controller.createRole));
router.get("/roles", requirePermissions(PERMISSIONS.ROLE_READ), wrap(controller.listRoles));
router.patch("/roles/:id", requirePermissions(PERMISSIONS.ROLE_UPDATE), validate(updateRoleSchema), wrap(controller.updateRole));
router.delete("/roles/:id", requirePermissions(PERMISSIONS.ROLE_DELETE), wrap(controller.deleteRole));
router.post("/permissions", requirePermissions(PERMISSIONS.PERMISSION_CREATE), validate(createPermissionSchema), wrap(controller.createPermission));
router.get("/permissions", requirePermissions(PERMISSIONS.PERMISSION_READ), wrap(controller.listPermissions));
router.post("/roles/:roleId/permissions", requirePermissions(PERMISSIONS.ROLE_PERMISSION_ASSIGN), validate(assignPermissionsSchema), wrap(controller.assignPermissions));

export default router;
