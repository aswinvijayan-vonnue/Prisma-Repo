import { AuthenticatedRequest } from "./auth.middlware";
import { Request, Response, NextFunction } from "express";
import { ForbiddenError } from "../utils/errors.js";

const PERMISSION_MATRIX = {
  CUSTOMER: ["ticket_create", "ticket_view", "user_view"],
  AGENT: ["ticket_view"],
  ADMIN: [
    "ticket_view",
    "update_ticket",
    "ticket_create",
    "view_all_users",
    "ticket_delete",
  ],
};

function getPermission(role: string) {
  return PERMISSION_MATRIX[role as keyof typeof PERMISSION_MATRIX] || [];
}

export function requirePermission(permission: string) {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      const role = (req as AuthenticatedRequest).user!.role;
      const permissions = getPermission(role);
      if (!permissions.includes(permission))
        throw new ForbiddenError("Unauthorized access");
      next();
    } catch (error) {
      next(error);
    }
  };
}
