import { z } from "zod";

export const createQuestionSchema = z.object({
  course: z.string().trim().min(1),
  topic: z.string().trim().min(2).max(200),
  text: z.string().trim().min(5),
  options: z.array(z.string().trim().min(1)).length(4),
  correctIndex: z.number().int().min(0).max(3),
  explanation: z.string().trim().min(5),
});

export const updateQuestionSchema = createQuestionSchema
  .partial()
  .omit({ course: true });

export type CreateQuestionInput = z.infer<typeof createQuestionSchema>;
export type UpdateQuestionInput = z.infer<typeof updateQuestionSchema>;
