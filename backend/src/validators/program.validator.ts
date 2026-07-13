import { z } from "zod";

const objectIdRegex = /^[0-9a-fA-F]{24}$/;

export const createProgramSchema = z.object({
  name: z.string().trim().min(2).max(200),
  code: z.string().trim().min(2).max(20),
  level: z.enum(["certificate", "diploma", "bachelor", "masters", "phd"]),
  department: z.string().regex(objectIdRegex, "Invalid department id"),
  durationYears: z.number().int().min(1).max(7),
  totalSemesters: z.number().int().min(1).max(14).optional(),
});

export const updateProgramSchema = createProgramSchema.partial();

export type CreateProgramInput = z.infer<typeof createProgramSchema>;
export type UpdateProgramInput = z.infer<typeof updateProgramSchema>;
