import type { Request, Response, NextFunction } from "express";
import { verifyToken } from "../utils/jwt.js";
import { UnauthorizedError } from "../utils/errors.js";

export type AuthUser = {
  userId: number;
  role: "CUSTOMER" | "AGENT" | "ADMIN";
};

export type AuthenticatedRequest = Request & { user?: AuthUser };

export function requireAuth(req: Request, res: Response, next: NextFunction) {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader?.startsWith("Bearer "))
      throw new UnauthorizedError("Unauthorized access");
    const token = authHeader.replace("Bearer ", "");
    const val = verifyToken(token);
    (req as AuthenticatedRequest).user = val;
    next();
  } catch (err) {
    next(new UnauthorizedError("Unauthorized access"));
  }
}
