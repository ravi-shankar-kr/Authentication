import { Business } from "../models/index.js";
import { ApiError } from "../utils/ApiError.js";

export class BusinessService {
  async getProfile(businessId) {
    const business = await Business.findById(businessId);
    if (!business) throw new ApiError(404, "Business not found");
    return business;
  }

  async updateProfile(businessId, payload) {
    const business = await Business.findByIdAndUpdate(businessId, payload, { new: true });
    if (!business) throw new ApiError(404, "Business not found");
    return business;
  }
}
