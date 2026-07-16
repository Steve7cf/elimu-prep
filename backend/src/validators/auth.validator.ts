import { z } from "zod";

const objectIdRegex = /^[0-9a-fA-F]{24}$/;

export const registerSchema = z
  .object({
    name: z.string().trim().min(2).max(100),
    email: z.string().trim().toLowerCase().email(),
    password: z.string().min(8).max(72),
    institution: z.string().regex(objectIdRegex, "Invalid institution id"),
    program: z.string().regex(objectIdRegex, "Invalid program id").optional(),
    department: z
      .string()
      .regex(objectIdRegex, "Invalid department id")
      .optional(),
    currentYear: z.number().int().min(1).max(7).optional(),
    currentSemester: z.number().int().min(1).max(2).optional(),
    role: z.enum(["student", "instructor"]).optional(),
  })
  .refine((data) => (data.role ?? "student") !== "student" || !!data.program, {
    message: "Program is required for student registration",
    path: ["program"],
  })
  .refine((data) => data.role !== "instructor" || !!data.department, {
    message: "Department is required for instructor registration",
    path: ["department"],
  });

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(1),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
