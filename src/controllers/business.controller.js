import { BusinessService } from "../services/business.service.js";
import { ApiResponse } from "../utils/ApiResponse.js";

export class BusinessController {
  constructor() {
    this.businessService = new BusinessService();
  }

  profile = async (req, res) => {
    const business = await this.businessService.getProfile(req.user.businessId);
    res.status(200).json(new ApiResponse(200, { business }, "Business profile fetched"));
  };

  updateProfile = async (req, res) => {
    const business = await this.businessService.updateProfile(req.user.businessId, req.body);
    res.status(200).json(new ApiResponse(200, { business }, "Business profile updated"));
  };
}
