import type {
  TicketInput,
  Ticket,
  StatusType,
  QueryOptions,
} from "../types/types.js";
import {
  addTicket,
  listTickets,
  deleteTicket,
  getTicketById,
  updateStatusById,
  updateAssignee,
} from "../Repository/dataReadWrite.js";
import { PRIORITY, Prisma, STATUS } from "../generated/prisma/client.js";
import { ValidationError, NotFoundError } from "../utils/errors.js";
import { ticketsUncheckedCreateInput } from "../generated/prisma/models.js";
import { z } from "zod";
import { ZodError } from "zod";

import type { AuthUser } from "../Middlewares/auth.middlware.js";

export async function postTicket(
  user: AuthUser,
  tck: ticketsUncheckedCreateInput,
) {
  try {
    const data = validateTicket.parse(tck);
    const input = { ...data, raised_by: user.userId };
    await addTicket(user, input);
  } catch (err: unknown) {
    if (err instanceof ZodError)
      throw new ValidationError("Invalid ticket entry", 422);
    throw err;
  }
}

export async function getAllTicket(user: AuthUser, options: QueryOptions) {
  try {
    const tickets = await listTickets(user, options);
    return tickets;
  } catch (err: unknown) {
    throw err;
  }
}

export async function viewSpecificTicket(user: AuthUser, id: number) {
  try {
    const res = await getTicketById(user, id);
    if (!res)
      throw new NotFoundError(`No record found for the provided ID:${id}`, 404);
    return res;
  } catch (err: unknown) {
    throw err;
  }
}

export async function updateStatus(user: AuthUser, id: number, status: STATUS) {
  try {
    if (
      status.trim() === "" ||
      !(
        status.toLowerCase() === "pending" ||
        status.toLowerCase() === "completed" ||
        status.toLowerCase() === "in progress"
      )
    )
      throw new ValidationError("Invalid status value", 422);
    const res = await updateStatusById(user, id, status);
    if (!res)
      throw new NotFoundError(`No record found for the provided ID:${id}`, 404);
  } catch (err) {
    throw err;
  }
}

export async function assignTicket(
  user: AuthUser,
  id: number,
  assigneeId: number,
) {
  try {
    const res = await updateAssignee(user, id, assigneeId);
    if (!res)
      throw new NotFoundError(`No record found for the provided ID:${id}`, 404);
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError) {
      if (err.code === "P2025")
        throw new NotFoundError("Record not found", 404);
      else if (err.code === "P2003")
        throw new NotFoundError(
          "Invalid reference related record doesnot exist",
          412,
        );
    }
    throw err;
  }
}

export async function deleteTick(user: AuthUser, id: number) {
  try {
    const isOk = await deleteTicket(user, id);
    if (!isOk)
      throw new NotFoundError(`No record found for the provided ID:${id}`, 404);
  } catch (error) {
    throw error;
  }
}

export const validateTicket = z.object({
  title: z.string().min(1),
  description: z.string().min(1),
  priority: z.preprocess(
    (val) => (typeof val === "string" ? val.toUpperCase() : val),
    z.nativeEnum(PRIORITY).optional(),
  ),
  status: z.preprocess(
    (val) => (typeof val === "string" ? val.toUpperCase() : val),
    z.nativeEnum(STATUS).optional(),
  ),
});
