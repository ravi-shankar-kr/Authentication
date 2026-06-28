import { Router } from "express";
import authRoutes from "./auth.routes.js";
import userRoutes from "./user.routes.js";
import rbacRoutes from "./rbac.routes.js";
import sessionRoutes from "./session.routes.js";
import auditRoutes from "./audit.routes.js";
import businessRoutes from "./business.routes.js";

const router = Router();

router.get("/health", (_req, res) => res.json({ success: true, message: "MartMint API is healthy" }));
router.use("/auth", authRoutes);
router.use("/users", userRoutes);
router.use("/", rbacRoutes);
router.use("/sessions", sessionRoutes);
router.use("/audit-logs", auditRoutes);
router.use("/business", businessRoutes);

export default router;
