import { Session, RefreshToken } from "../models/index.js";
import { ApiError } from "../utils/ApiError.js";

export class SessionService {
  listUserSessions(userId) {
    return Session.find({ userId }).sort({ lastUsedAt: -1 });
  }

  async revokeSession(sessionId, userId) {
    const session = await Session.findOneAndUpdate({ _id: sessionId, userId }, { isActive: false, revokedAt: new Date() }, { new: true });
    if (!session) throw new ApiError(404, "Session not found");
    await RefreshToken.updateMany({ sessionId, revokedAt: null }, { revokedAt: new Date() });
    return session;
  }
}
