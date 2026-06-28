import { Permission, Role, RolePermission } from "../models/index.js";
import { DEFAULT_ROLE_PERMISSIONS, PERMISSIONS } from "../constants/roles.js";
import { RoleRepository } from "../repositories/role.repository.js";
import { ApiError } from "../utils/ApiError.js";

export class RbacService {
  constructor() {
    this.roleRepository = new RoleRepository();
  }

  async seedDefaultPermissions() {
    const permissions = Object.values(PERMISSIONS);
    for (const key of permissions) {
      const [module, action] = key.split(":");
      await Permission.updateOne(
        { key },
        { $setOnInsert: { key, module, action, description: `${action} ${module}` } },
        { upsert: true }
      );
    }
  }

  async createDefaultRolesForBusiness(businessId) {
    await this.seedDefaultPermissions();
    const permissionDocs = await Permission.find({ key: { $in: Object.values(PERMISSIONS) } });
    const permissionMap = new Map(permissionDocs.map((permission) => [permission.key, permission._id]));

    const createdRoles = [];
    for (const [roleKey, permissionKeys] of Object.entries(DEFAULT_ROLE_PERMISSIONS)) {
      const role = await Role.findOneAndUpdate(
        { businessId, key: roleKey },
        {
          $setOnInsert: {
            businessId,
            key: roleKey,
            name: roleKey.split("_").map((w) => w[0].toUpperCase() + w.slice(1)).join(" "),
            isSystem: true,
          },
        },
        { upsert: true, new: true }
      );
      createdRoles.push(role);
      const permissionIds = permissionKeys.map((key) => permissionMap.get(key)).filter(Boolean);
      await this.roleRepository.assignPermissions(role._id, permissionIds);
    }
    return createdRoles;
  }

  async getPermissionKeysByRoleIds(roleIds) {
    const rolePermissions = await this.roleRepository.findRolePermissions(roleIds);
    return [...new Set(rolePermissions.map((item) => item.permissionId?.key).filter(Boolean))];
  }

  async createRole({ businessId, name, key, description }) {
    return this.roleRepository.create({ businessId, name, key, description });
  }

  listRoles(businessId) {
    return this.roleRepository.findByBusiness(businessId);
  }

  async updateRole(roleId, businessId, payload) {
    const role = await Role.findOneAndUpdate({ _id: roleId, businessId }, payload, { new: true });
    if (!role) throw new ApiError(404, "Role not found");
    return role;
  }

  async deleteRole(roleId, businessId) {
    const role = await Role.findOne({ _id: roleId, businessId });
    if (!role) throw new ApiError(404, "Role not found");
    if (role.isSystem) throw new ApiError(400, "System role cannot be deleted");
    role.isActive = false;
    await role.save();
    return role;
  }

  createPermission(payload) {
    return Permission.create(payload);
  }

  listPermissions() {
    return Permission.find({ isActive: true });
  }

  async assignPermissions(roleId, businessId, permissionIds) {
    const role = await Role.findOne({ _id: roleId, businessId, isActive: true });
    if (!role) throw new ApiError(404, "Role not found");
    return this.roleRepository.assignPermissions(roleId, permissionIds);
  }
}
