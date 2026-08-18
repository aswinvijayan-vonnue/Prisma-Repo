import { Ticket, User } from "../types/types.js";
import { prisma } from "../lib/prisma.js";
export async function listTickets() {
  try {
    const res = await prisma.tickets.findMany();
    return res;
  } catch (error: unknown) {
    throw error;
  }
}

export async function getTicketById(id: number) {
  try {
    const res = await prisma.tickets.findUnique({ where: { id: id } });
    if (!res) return false;
    return res;
  } catch (error) {
    throw error;
  }
}

export async function updateStatusById(id: number, status: string) {
  try {
    const statusUp = await prisma.tickets.update({
      where: { id: id },
      data: { status: status },
    });
    console.log(statusUp);
    return true;
  } catch (error) {
    if (error instanceof Error && "code" in error && error.code === "P2025")
      return false;
    console.log(error);
    throw error;
  }
}

export async function updateAssignee(ticketId: number, assigneeId: number) {
  try {
    await prisma.tickets.update({
      where: { id: ticketId },
      data: { assignee: assigneeId },
    });
    return true;
  } catch (error) {
    if (error instanceof Error && "code" in error && error.code === "P2003")
      return false;
    throw error;
  }
}

export async function addTicket(ticket: Ticket) {
  try {
    const tick = await prisma.tickets.create({
      data: {
        title: ticket.title,
        description: ticket.description,
        priority: ticket.priority,
        status: ticket.status,
      },
    });
    return tick;
  } catch (error: unknown) {
    throw error;
  }
}

export async function deleteTicket(id: number) {
  try {
    await prisma.tickets.delete({ where: { id: id } });
    return true;
  } catch (error: unknown) {
    if (error instanceof Error && "code" in error && error.code === "P2025") {
      return false;
    }
    console.log(error);
    throw error;
  }
}
export async function addUser(user: User) {
  try {
    const created_user = await prisma.users.create({
      data: { name: user.name, email: user.email },
    });
    console.log(created_user);
  } catch (error: unknown) {
    throw error;
  }
}
