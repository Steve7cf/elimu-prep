import { z } from "zod";

export const createInstitutionSchema = z.object({
  name: z.string().trim().min(2).max(200),
  shortName: z.string().trim().min(2).max(20),
  ownership: z.enum(["public", "private"]),
  status: z.enum(["accredited", "chartered", "provisional"]).optional(),
  region: z.string().trim().min(2),
  country: z.string().trim().min(2).optional(),
  website: z.string().url().optional(),
});

export const updateInstitutionSchema = createInstitutionSchema.partial();

export type CreateInstitutionInput = z.infer<typeof createInstitutionSchema>;
export type UpdateInstitutionInput = z.infer<typeof updateInstitutionSchema>;
