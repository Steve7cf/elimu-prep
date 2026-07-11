import { z } from "zod";

export const createCourseSchema = z.object({
  name: z.string().trim().min(2).max(200),
  code: z.string().trim().min(2).max(20),
  institution: z.string().trim().min(2),
});

export const updateCourseSchema = createCourseSchema.partial();

export type CreateCourseInput = z.infer<typeof createCourseSchema>;
export type UpdateCourseInput = z.infer<typeof updateCourseSchema>;
