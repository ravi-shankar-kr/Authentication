import { RbacService } from "../services/rbac.service.js";
import { ApiResponse } from "../utils/ApiResponse.js";

export class RbacController {
  constructor() {
    this.rbacService = new RbacService();
  }

  createRole = async (req, res) => {
    const role = await this.rbacService.createRole({ businessId: req.user.businessId, ...req.body });
    res.status(201).json(new ApiResponse(201, { role }, "Role created"));
  };

  listRoles = async (req, res) => {
    const roles = await this.rbacService.listRoles(req.user.businessId);
    res.status(200).json(new ApiResponse(200, { roles }, "Roles fetched"));
  };

  updateRole = async (req, res) => {
    const role = await this.rbacService.updateRole(req.params.id, req.user.businessId, req.body);
    res.status(200).json(new ApiResponse(200, { role }, "Role updated"));
  };

  deleteRole = async (req, res) => {
    const role = await this.rbacService.deleteRole(req.params.id, req.user.businessId);
    res.status(200).json(new ApiResponse(200, { role }, "Role deleted"));
  };

  createPermission = async (req, res) => {
    const permission = await this.rbacService.createPermission(req.body);
    res.status(201).json(new ApiResponse(201, { permission }, "Permission created"));
  };

  listPermissions = async (_req, res) => {
    const permissions = await this.rbacService.listPermissions();
    res.status(200).json(new ApiResponse(200, { permissions }, "Permissions fetched"));
  };

  assignPermissions = async (req, res) => {
    const rolePermissions = await this.rbacService.assignPermissions(req.params.roleId, req.user.businessId, req.body.permissionIds);
    res.status(200).json(new ApiResponse(200, { rolePermissions }, "Permissions assigned"));
  };
}
