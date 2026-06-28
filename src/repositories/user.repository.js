import { User } from "../models/index.js";
import { BaseRepository } from "./base.repository.js";

export class UserRepository extends BaseRepository {
  constructor() {
    super(User);
  }

  findActiveByBusiness(businessId) {
    return User.find({ businessId, deletedAt: null }).select("-password").populate("roles");
  }

  findByIdInBusiness(id, businessId) {
    return User.findOne({ _id: id, businessId, deletedAt: null }).select("-password").populate("roles");
  }
}
