import { ApiError } from "../utils/ApiError.js";

export const requireRoles = (...roles) => (req, _res, next) => {
  const userRoles = (req.user?.roles || []).map((role) => role.key);
  if (!roles.some((role) => userRoles.includes(role))) return next(new ApiError(403, "Role access denied"));
  next();
};

export const requirePermissions = (...permissions) => (req, _res, next) => {
  const userPermissions = req.auth?.permissions || [];
  if (!permissions.every((permission) => userPermissions.includes(permission))) return next(new ApiError(403, "Permission access denied"));
  next();
};
