import { TokenService } from "../services/token.service.js";
import { User } from "../models/index.js";
import { ApiError } from "../utils/ApiError.js";

const tokenService = new TokenService();

export const authMiddleware = async (req, _res, next) => {
  try {
    const authHeader = req.headers.authorization || "";
    const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : req.cookies?.accessToken;
    if (!token) throw new ApiError(401, "Access token is required");

    const decoded = tokenService.verifyAccessToken(token);
    const user = await User.findById(decoded.sub).populate("roles");
    if (!user || !user.isActive || user.isSuspended || user.deletedAt) throw new ApiError(401, "Unauthorized user");

    req.user = user;
    req.auth = decoded;
    next();
  } catch (error) {
    next(error.statusCode ? error : new ApiError(401, "Invalid or expired access token"));
  }
};
