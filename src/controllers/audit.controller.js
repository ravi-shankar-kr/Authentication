import { AuditService } from "../services/audit.service.js";
import { ApiResponse } from "../utils/ApiResponse.js";

export class AuditController {
  constructor() {
    this.auditService = new AuditService();
  }

  list = async (req, res) => {
    const auditLogs = await this.auditService.list(req.user.businessId);
    res.status(200).json(new ApiResponse(200, { auditLogs }, "Audit logs fetched"));
  };
}
