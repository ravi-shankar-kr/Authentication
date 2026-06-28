import { UserService } from "../services/user.service.js";
import { ApiResponse } from "../utils/ApiResponse.js";

export class UserController {
  constructor() {
    this.userService = new UserService();
  }

  create = async (req, res) => {
    const user = await this.userService.createEmployee({ businessId: req.user.businessId, actorId: req.user._id, payload: req.body });
    res.status(201).json(new ApiResponse(201, { user }, "Employee created and invitation sent"));
  };

  list = async (req, res) => {
    const users = await this.userService.listUsers(req.user.businessId);
    res.status(200).json(new ApiResponse(200, { users }, "Users fetched"));
  };

  getById = async (req, res) => {
    const user = await this.userService.getUser(req.params.id, req.user.businessId);
    res.status(200).json(new ApiResponse(200, { user }, "User fetched"));
  };

  update = async (req, res) => {
    const user = await this.userService.updateUser(req.params.id, req.user.businessId, req.body);
    res.status(200).json(new ApiResponse(200, { user }, "User updated"));
  };

  suspend = async (req, res) => {
    const user = await this.userService.suspendUser(req.params.id, req.user.businessId);
    res.status(200).json(new ApiResponse(200, { user }, "User suspended"));
  };

  activate = async (req, res) => {
    const user = await this.userService.activateUser(req.params.id, req.user.businessId);
    res.status(200).json(new ApiResponse(200, { user }, "User activated"));
  };

  remove = async (req, res) => {
    const user = await this.userService.softDeleteUser(req.params.id, req.user.businessId);
    res.status(200).json(new ApiResponse(200, { user }, "User deleted"));
  };
}
