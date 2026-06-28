import { Role, Permission, RolePermission } from "../models/index.js";
import { BaseRepository } from "./base.repository.js";

export class RoleRepository extends BaseRepository {
  constructor() {
    super(Role);
  }

  findByBusiness(businessId) {
    return Role.find({ businessId, isActive: true });
  }

  findRolePermissions(roleIds) {
    return RolePermission.find({ roleId: { $in: roleIds } }).populate("permissionId");
  }

  async assignPermissions(roleId, permissionIds) {
    await RolePermission.deleteMany({ roleId });
    if (!permissionIds.length) return [];
    return RolePermission.insertMany(permissionIds.map((permissionId) => ({ roleId, permissionId })));
  }

  findPermissions() {
    return Permission.find({ isActive: true });
  }
}
