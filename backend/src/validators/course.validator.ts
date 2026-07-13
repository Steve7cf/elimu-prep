import { z } from "zod";

const objectIdRegex = /^[0-9a-fA-F]{24}$/;

export const createCourseSchema = z.object({
  name: z.string().trim().min(2).max(200),
  code: z.string().trim().min(2).max(20),
  program: z.string().regex(objectIdRegex, "Invalid program id"),
  yearOfStudy: z.number().int().min(1).max(7),
  semester: z.number().int().min(1).max(2),
  creditHours: z.number().int().min(1).max(12).optional(),
});

export const updateCourseSchema = createCourseSchema.partial();

export type CreateCourseInput = z.infer<typeof createCourseSchema>;
export type UpdateCourseInput = z.infer<typeof updateCourseSchema>;
