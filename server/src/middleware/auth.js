import { verifyToken } from "../lib/jwt.js";
import User from "../models/User.js";

export async function requireAuth(req, res, next) {
  try {
    const name = process.env.COOKIE_NAME || "pg_token";
    const token = req.cookies?.[name];
    if (!token) {
      res.status(401);
      throw new Error("Not authenticated");
    }

    const decoded = verifyToken(token);
    const user = await User.findById(decoded.id).select("-passwordHash");
    if (!user) {
      res.status(401);
      throw new Error("User not found");
    }

    req.user = user;
    next();
  } catch (e) {
    next(e);
  }
}

export function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user) {
      res.status(401);
      return next(new Error("Not authenticated"));
    }
    if (!roles.includes(req.user.role)) {
      res.status(403);
      return next(new Error("Forbidden"));
    }
    next();
  };
}
