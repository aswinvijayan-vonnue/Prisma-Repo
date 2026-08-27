import bcrypt from "bcrypt";
import { prisma } from "../lib/prisma.js";
import { type User } from "../types/types.js";

import { signToken } from "../utils/jwt.js";
import {
  ConflictError,
  UnauthorizedError,
  ValidationError,
} from "../utils/errors.js";
import type { RegistrationType, LoginType } from "./auth.schema.js";
import { registrationSchema } from "./auth.schema.js";

function toSafeUser(user: User) {
  const { passwordHash, ...safeUser } = user;
  return safeUser;
}
export class AuthService {
  async register(input: RegistrationType) {
    const existingUser = await prisma.users.findUnique({
      where: { email: input.email },
    });
    if (existingUser) throw new ConflictError("Email already exists");
    const isSafe = registrationSchema.safeParse(input);
    if (!isSafe.success) throw new ValidationError(isSafe.error.message, 404);
    const passHash = await bcrypt.hash(input.password, 10);
    const user = await prisma.users.create({
      data: {
        email: input.email,
        name: input.name,
        passwordHash: passHash,
        ...(input.role && { role: input.role }),
      },
    });
    return {
      user: toSafeUser(user),
      token: signToken({ user_id: user.user_id, role: user.role }),
    };
  }
  async login(input: LoginType) {
    const user = await prisma.users.findUnique({
      where: { email: input.email },
    });
    if (!user) throw new UnauthorizedError("Invalid email or password");
    const isPasswordValid = await bcrypt.compare(
      input.password,
      user.passwordHash,
    );
    if (!isPasswordValid)
      throw new UnauthorizedError("Invalid email or password");
    return {
      user: toSafeUser(user),
      token: signToken({ user_id: user.user_id, role: user.role }),
    };
  }

  async getCurrentUser(id: number) {
    const user = await prisma.users.findUniqueOrThrow({
      where: { user_id: id },
    });
    return toSafeUser(user as User);
  }
}
