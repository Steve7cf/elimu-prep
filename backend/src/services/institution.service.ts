import { Institution } from "../models/Institution.model.js";
import { AppError } from "../utils/AppError.js";
import type {
  CreateInstitutionInput,
  UpdateInstitutionInput,
} from "../validators/institution.validator.js";

export const createInstitution = async (input: CreateInstitutionInput) => {
  const existing = await Institution.findOne({
    shortName: input.shortName.toUpperCase(),
  });
  if (existing) {
    throw new AppError("Institution with this short name already exists", 409);
  }

  return Institution.create(input);
};

export const listInstitutions = async (region?: string) => {
  const filter = region ? { region, isActive: true } : { isActive: true };
  return Institution.find(filter).sort({ name: 1 });
};

export const getInstitutionById = async (id: string) => {
  const institution = await Institution.findById(id);
  if (!institution) {
    throw new AppError("Institution not found", 404);
  }
  return institution;
};

export const updateInstitution = async (
  id: string,
  input: UpdateInstitutionInput,
) => {
  const institution = await Institution.findByIdAndUpdate(id, input, {
    new: true,
    runValidators: true,
  });
  if (!institution) {
    throw new AppError("Institution not found", 404);
  }
  return institution;
};

export const deleteInstitution = async (id: string) => {
  const institution = await Institution.findByIdAndUpdate(
    id,
    { isActive: false },
    { new: true },
  );
  if (!institution) {
    throw new AppError("Institution not found", 404);
  }
  return institution;
};
