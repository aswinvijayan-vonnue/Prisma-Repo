import { Router } from "express";
import { authController } from "./auth.controller.js";
import { requireAuth } from "../Middlewares/auth.middlware.js";

export const authRouter = Router();

authRouter.post("/register", (req, res, next) => {
  authController.register(req, res).catch(next);
});

authRouter.post("/login", (req, res, next) => {
  authController.login(req, res).catch(next);
});

authRouter.get("/me", requireAuth, (req, res, next) => {
  authController.getInfo(req, res).catch(next);
});
