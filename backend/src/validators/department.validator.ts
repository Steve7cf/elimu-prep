import { z } from "zod";

const objectIdRegex = /^[0-9a-fA-F]{24}$/;

export const createDepartmentSchema = z.object({
  name: z.string().trim().min(2).max(200),
  code: z.string().trim().min(2).max(20),
  faculty: z.string().regex(objectIdRegex, "Invalid faculty id"),
});

export const updateDepartmentSchema = createDepartmentSchema.partial();

export type CreateDepartmentInput = z.infer<typeof createDepartmentSchema>;
export type UpdateDepartmentInput = z.infer<typeof updateDepartmentSchema>;
