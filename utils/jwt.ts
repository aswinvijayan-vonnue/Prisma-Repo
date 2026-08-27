import jwt from "jsonwebtoken";
import { AuthUser } from "../types/types.js";
import { env } from "../config/env.js";

type jwtPayload = AuthUser & jwt.JwtPayload;
export function signToken(payload: {
  user_id: number;
  role: "ADMIN" | "AGENT" | "CUSTOMER";
}): string {
  return jwt.sign(payload, env.JWT_SECRET as jwt.Secret, {
    expiresIn: env.JWT_EXPIRES_IN as unknown as NonNullable<
      jwt.SignOptions["expiresIn"]
    >,
  });
}

export function verifyToken(token: string) {
  const decoded = jwt.verify(token, env.JWT_SECRET) as jwtPayload;
  return {
    userId: decoded.user_id,
    role: decoded.role,
  };
}
