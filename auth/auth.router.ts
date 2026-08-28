import { Router } from "express";
import { authController } from "./auth.controller.js";
import { requireAuth } from "../Middlewares/auth.middlware.js";

export const authRouter = Router();

/**
 * @openapi
 *  /api/user/register:
 *   post:
 *     summary: Register a new end user
 *     tags: [Authentication]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, password, name]
 *             properties:
 *               email: { type: string, format: email }
 *               password: { type: string }
 *               name: { type: string }
 *     responses:
 *       201:
 *         description: Created successfully
 *       409:
 *         description: Email already exists
 *       401:
 *         description: Invalid input
 */

authRouter.post("/register", (req, res, next) => {
  authController.register(req, res).catch(next);
});

/**
 * @openapi
 *  /api/user/login:
 *   post:
 *     summary: User Login
 *     tags: [Authentication]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, password]
 *             properties:
 *               email: { type: string, format: email }
 *               password: { type: string }
 *     responses:
 *       200:
 *         description: Authenticated successfully
 *       401:
 *         description: Invalid email or password
 */

authRouter.post("/login", (req, res, next) => {
  authController.login(req, res).catch(next);
});

/**
 * @openapi
 *  /api/user/me:
 *   get:
 *     summary: Get the currently authenticated user
 *     tags: [Authentication]
 *     security:
 *       - bearerAuth : []
 *     responses:
 *       200:
 *         description: Current user profile
 */

authRouter.get("/me", requireAuth, (req, res, next) => {
  authController.getInfo(req, res).catch(next);
});
