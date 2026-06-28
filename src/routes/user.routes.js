import { Router } from "express";
import { UserController } from "../controllers/user.controller.js";
import { authMiddleware } from "../middlewares/auth.middleware.js";
import { requirePermissions } from "../middlewares/rbac.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import { wrap } from "../lib/wrapAsyncRoute.js";
import { PERMISSIONS } from "../constants/roles.js";
import { createUserSchema, updateUserSchema } from "../validators/user.validation.js";

const router = Router();
const controller = new UserController();

router.use(authMiddleware);
router.post("/", requirePermissions(PERMISSIONS.USER_CREATE), validate(createUserSchema), wrap(controller.create));
router.get("/", requirePermissions(PERMISSIONS.USER_READ), wrap(controller.list));
router.get("/:id", requirePermissions(PERMISSIONS.USER_READ), wrap(controller.getById));
router.patch("/:id", requirePermissions(PERMISSIONS.USER_UPDATE), validate(updateUserSchema), wrap(controller.update));
router.patch("/:id/suspend", requirePermissions(PERMISSIONS.USER_SUSPEND), wrap(controller.suspend));
router.patch("/:id/activate", requirePermissions(PERMISSIONS.USER_UPDATE), wrap(controller.activate));
router.delete("/:id", requirePermissions(PERMISSIONS.USER_DELETE), wrap(controller.remove));

export default router;
