import express from "express";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import swaggerJsdoc from "swagger-jsdoc";
import swaggerUi from "swagger-ui-express";
import { randomUUID } from "crypto";
import morgan from "morgan";
import cors from "cors";
import type { Request, Response, NextFunction } from "express";
import ticketRouter from "./Routes/ticketRoutes.js";
import { authRouter } from "./auth/auth.router.js";
import { errorHandler } from "./Middlewares/errorHandling.js";
import { notFoundHandler } from "./Middlewares/notFoundHandling.js";
const authLimiter = rateLimit({
  windowMs: 5 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  message: "Too many attempts,try again later",
});

const swaggerSpec = swaggerJsdoc({
  definition: {
    openapi: "3.0.0",
    info: {
      title: "prisma-repo",
      version: "1.0.0",
    },
    components: {
      securitySchemes: {
        bearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT",
        },
      },
    },
  },
  apis: ["./auth/auth.router.ts", "./Routes/*.ts"],
});
const app = express();
app.use((req: Request, res: Response, next: NextFunction) => {
  const requestId = randomUUID();
  req.headers["x-request-id"] = requestId;
  res.setHeader("x-request-id", requestId);
  res.locals.requestId = requestId;
  next();
});
morgan.token("id", (req: Request) => {
  return req.headers["x-request-id"] as string;
});
app.use(morgan(`:id :method :url :status - :response-time ms`));
app.use(helmet());
app.use(express.json({ limit: "50kb" }));
app.use(
  cors({
    origin: "http://example.com",
    credentials: true,
  }),
);

app.get("/health", (req: Request, res: Response) => {
  res.status(200).json({ response: "OK" });
});

app.use("/api/docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));
app.use("/api/user", authLimiter, authRouter);
app.use("/ticket", ticketRouter);
app.use(notFoundHandler);
app.use(errorHandler);

export default app;
