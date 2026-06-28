import { SessionService } from "../services/session.service.js";
import { ApiResponse } from "../utils/ApiResponse.js";

export class SessionController {
  constructor() {
    this.sessionService = new SessionService();
  }

  list = async (req, res) => {
    const sessions = await this.sessionService.listUserSessions(req.user._id);
    res.status(200).json(new ApiResponse(200, { sessions }, "Sessions fetched"));
  };

  revoke = async (req, res) => {
    const session = await this.sessionService.revokeSession(req.params.sessionId, req.user._id);
    res.status(200).json(new ApiResponse(200, { session }, "Session revoked"));
  };
}
