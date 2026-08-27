import { type Request, type Response, type NextFunction } from "express";
import { AppError } from "../utils/errors.js";
import { success, ZodError } from "zod";

export function errorHandler(
  err: Error,
  req: Request,
  res: Response,
  next: NextFunction,
) {
  if (err instanceof ZodError)
    return res
      .status(400)
      .json({
        success: false,
        message: "Request validation failed",
        requestId: res.locals.requestId,
      });
  else if (err instanceof AppError) {
    return res
      .status(err.statusCode)
      .json({
        success: false,
        message: err.message,
        requestId: res.locals.requestId,
      });
  }
  return res
    .status(500)
    .json({
      success: false,
      message: "Internal server error",
      requestId: res.locals.requestId,
    });
}
