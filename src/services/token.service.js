import jwt from "jsonwebtoken";
import { config } from "../config/config.js";

export class TokenService {
  generateAccessToken(user, permissions = []) {
    return jwt.sign(
      {
        sub: user._id.toString(),
        businessId: user.businessId.toString(),
        roles: (user.roles || []).map((role) => role.key || role.toString()),
        permissions,
      },
      config.JWT_ACCESS_SECRET,
      { expiresIn: config.ACCESS_TOKEN_EXPIRES_IN }
    );
  }

  generateRefreshToken(payload) {
    return jwt.sign(payload, config.JWT_REFRESH_SECRET, { expiresIn: config.REFRESH_TOKEN_EXPIRES_IN });
  }

  verifyAccessToken(token) {
    return jwt.verify(token, config.JWT_ACCESS_SECRET);
  }

  verifyRefreshToken(token) {
    return jwt.verify(token, config.JWT_REFRESH_SECRET);
  }
}
