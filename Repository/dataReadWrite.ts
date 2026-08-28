import { Ticket, User, QueryOptions } from "../types/types.js";
import { prisma } from "../lib/prisma.js";
import { PRIORITY, STATUS } from "../generated/prisma/enums.js";
import { z } from "zod";
import { ZodError } from "zod";
import {
  ticketsUncheckedCreateInput,
  usersUncheckedCreateInput,
} from "../generated/prisma/models.js";
import type { AuthUser } from "../Middlewares/auth.middlware.js";
import { ValidationError, ForbiddenError } from "../utils/errors.js";
export async function listTickets(user: AuthUser, options: QueryOptions) {
  try {
    const {
      page,
      pageSize,
      assignee,
      status,
      priority,
      search,
      sortField,
      sortDirection,
    } = options;
    const whereObj: Record<string, unknown> = {};
    const orderObj: Record<string, "asc" | "desc"> = {};
    const skipCount = page * pageSize;
    if (priority) {
      const res = validPrioritySchema.safeParse(priority);
      if (res.success) whereObj.priority = { equals: priority };
      else throw new ZodError(res.error.issues);
    }

    if (status) {
      const res = validStatusSchema.safeParse(status);
      if (res.success) whereObj.status = { equals: status };
      else throw new ZodError(res.error.issues);
    }

    if (search) whereObj.title = { contains: search, mode: "insensitive" };

    if (assignee !== -1) whereObj.assignee = assignee;
    if (sortField && sortDirection) orderObj[sortField] = sortDirection;
    if (user.role === "CUSTOMER") whereObj.raised_by = user.userId;
    else if (user.role === "AGENT" && !(assignee in whereObj))
      whereObj.assignee = { not: null };
    const res = await prisma.tickets.findMany({
      take: pageSize,
      skip: skipCount,
      where: whereObj,
      orderBy: orderObj,
    });
    const totalCount = await prisma.tickets.count({ where: whereObj });
    return {
      data: res,
      total: totalCount,
      page,
      pageSize,
    };
  } catch (error: unknown) {
    if (error instanceof ZodError) {
      throw new ValidationError("Invalid status or priority value", 400);
    }
    throw error;
  }
}

export async function getTicketById(user: AuthUser, id: number) {
  try {
    console.log("In get ticket by id", user);
    console.log("in heree ticket id is", id);
    const res = await prisma.tickets.findUnique({ where: { id: id } });
    if (!res) return false;
    console.log("hereee", res);
    if (res.raised_by !== user.userId)
      throw new ForbiddenError("Unauthorized access");
    return res;
  } catch (error) {
    throw error;
  }
}

export async function updateStatusById(
  user: AuthUser,
  id: number,
  status: STATUS,
) {
  try {
    if (user.role !== "ADMIN") throw new ForbiddenError("Unauthorized access");
    const statusUp = await prisma.tickets.update({
      where: { id: id },
      data: { status: status },
    });
    console.log(statusUp);
    return true;
  } catch (error) {
    if (error instanceof Error && "code" in error && error.code === "P2025")
      return false;
    throw error;
  }
}

export async function updateAssignee(
  user: AuthUser,
  ticketId: number,
  assigneeId: number,
) {
  try {
    if (user.role !== "ADMIN") throw new ForbiddenError("Unauthorized access");
    await prisma.tickets.update({
      where: { id: ticketId },
      data: { assignee: assigneeId },
    });
    return true;
  } catch (error) {
    throw error;
  }
}

export async function addTicket(
  user: AuthUser,
  ticket: ticketsUncheckedCreateInput,
) {
  try {
    const tick = await prisma.tickets.create({
      data: {
        title: ticket.title,
        description: ticket.description,
        priority: ticket.priority,
        status: ticket.status,
        raised_by: ticket.raised_by,
      },
    });
    return tick;
  } catch (error: unknown) {
    throw error;
  }
}

export async function deleteTicket(user: AuthUser, id: number) {
  try {
    if (user.role !== "ADMIN") throw new ForbiddenError("Unauthorized access");
    await prisma.tickets.delete({ where: { id: id } });
    return true;
  } catch (error: unknown) {
    if (error instanceof Error && "code" in error && error.code === "P2025") {
      return false;
    }
    throw error;
  }
}

const validStatusSchema = z.nativeEnum(STATUS);

const validPrioritySchema = z.nativeEnum(PRIORITY);
