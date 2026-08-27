import { NextFunction, type Request, type Response } from "express";
import {
  getAllTicket,
  postTicket,
  viewSpecificTicket,
  updateStatus,
  assignTicket,
  deleteTick,
} from "../Services/ticketServices.js";
import type { TicketInput } from "../types/types";
import { ValidationError, NotFoundError } from "../utils/errors.js";
import { QueryOptions } from "../types/types.js";
import type { AuthenticatedRequest } from "../Middlewares/auth.middlware.js";

export function getAuthUser(req: Request) {
  return (req as AuthenticatedRequest).user;
}

export async function getTicketDetails(req: Request, res: Response) {
  const options = req.query;
  const currentuser = getAuthUser(req);
  const typeSafeOptions: QueryOptions = {
    page: options.page ? parseInt(options.page as string) : 0,
    pageSize: options.pageSize ? parseInt(options.pageSize as string) : 30,
    status: options.status as string,
    priority: options.priority as string,
    search: options.search as string,
    sortField: (options.sortField as string) ?? "id",
    sortDirection:
      options.sortDirection && options.sortDirection === "desc"
        ? "desc"
        : "asc",
    assignee: options.assignee ? parseInt(options.assignee as string) : -1,
  };
  const tickets = await getAllTicket(currentuser!, typeSafeOptions);
  res.status(200).json(tickets);
}

export async function enterTicket(req: Request, res: Response) {
  try {
    const ticket = req.body;
    await postTicket(getAuthUser(req)!, ticket);
    res.status(201).json({ success: "Created new ticket successfully" });
  } catch (err: unknown) {
    throw err;
  }
}

export async function getSpecificTicketInformation(
  req: Request,
  res: Response,
) {
  try {
    const ticketId = Number(req.params.ticketId);
    const ticket = await viewSpecificTicket(getAuthUser(req)!, ticketId);
    res.status(200).json(ticket);
  } catch (error: unknown) {
    throw error;
  }
}

export async function statusUpdateController(req: Request, res: Response) {
  try {
    const id = Number(req.params.ticketId);
    const { status, assignee } = req.body;
    if (status && status.trim() !== "")
      await updateStatus(getAuthUser(req)!, id, status);
    else if (assignee && Number(assignee))
      await assignTicket(getAuthUser(req)!, id, Number(assignee));
    else throw new Error("Request body cannot be empty");
    res.status(200).json({ success: "Updated successfully" });
  } catch (err: unknown) {
    throw err;
  }
}

export async function deleteTicketController(req: Request, res: Response) {
  try {
    const id = Number(req.params.ticketId);
    await deleteTick(getAuthUser(req)!, id);
    res.status(202).json({ success: true, message: "deleted successfully" });
  } catch (err: unknown) {
    throw err;
  }
}
