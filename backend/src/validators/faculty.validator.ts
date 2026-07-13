import { z } from "zod";

const objectIdRegex = /^[0-9a-fA-F]{24}$/;

export const createFacultySchema = z.object({
  name: z.string().trim().min(2).max(200),
  code: z.string().trim().min(2).max(20),
  institution: z.string().regex(objectIdRegex, "Invalid institution id"),
});

export const updateFacultySchema = createFacultySchema.partial();

export type CreateFacultyInput = z.infer<typeof createFacultySchema>;
export type UpdateFacultyInput = z.infer<typeof updateFacultySchema>;
