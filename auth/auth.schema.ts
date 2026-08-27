import { z } from "zod";
import { ROLE } from "../generated/prisma/enums";

export const registrationSchema = z.object({
  email: z.email(),
  password: z
    .string()
    .min(8)
    .max(100)
    .regex(/[A-Z]/, "Password must contain atleast one uppercase letter")
    .regex(/[a-z]/, "Password must contain atleast one lowercase letter")
    .regex(/[0-9]/, "Password must contain atleast one number")
    .regex(
      /[^a-zA-Z0-9]/,
      "Password must include atleast one special character",
    ),
  name: z.string().min(1),
  role: z.nativeEnum(ROLE).optional(),
});

export const loginSchema = z.object({
  email: z.email(),
  password: z.string().min(1),
});

export type RegistrationType = z.infer<typeof registrationSchema>;
export type LoginType = z.infer<typeof loginSchema>;
