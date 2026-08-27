import type { Request, Response } from "express";
import type { LoginType, RegistrationType } from "./auth.schema";
import { AuthService } from "./auth.service.js";
import { AuthenticatedRequest } from "../Middlewares/auth.middlware.js";

const authService = new AuthService();

export class AuthController {
  async register(request: Request, response: Response) {
    const res = await authService.register(request.body);
    response.status(201).json({ data: res });
  }
  async login(request: Request, response: Response) {
    const res = await authService.login(request.body);
    response.status(200).json({ data: res });
  }
  async getInfo(request: Request, response: Response) {
    const authReq = request as AuthenticatedRequest;
    const userId = authReq.user!.userId;
    const res = await authService.getCurrentUser(userId);
    response.status(200).json({ data: res });
  }
}

export const authController = new AuthController();
