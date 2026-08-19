import { Request, Response } from "express";
import { postUser } from "../Services/userService.js";
import { User } from "../types/types.js";
import { ValidationError } from "../Services/ticketServices.js";

export async function enterUser(req: Request, res: Response) {
  try {
    const user: User = req.body;
    const val = await postUser(user);
    res.status(201).json({ success: "Added new user successfully", data: val });
  } catch (err) {
    if (err instanceof ValidationError)
      return res.status(err.statusCode).json({ error: err.message });
    if (err instanceof Error)
      return res.status(400).json({ error: err.message });
    throw err;
  }
}
