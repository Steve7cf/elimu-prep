import { Faculty } from "../models/Faculty.model.js";
import { Institution } from "../models/Institution.model.js";
import { AppError } from "../utils/AppError.js";
import type {
  CreateFacultyInput,
  UpdateFacultyInput,
} from "../validators/faculty.validator.js";

export const createFaculty = async (input: CreateFacultyInput) => {
  const institution = await Institution.findById(input.institution);
  if (!institution || !institution.isActive) {
    throw new AppError("Invalid institution", 400);
  }

  const existing = await Faculty.findOne({
    institution: input.institution,
    code: input.code.toUpperCase(),
  });
  if (existing) {
    throw new AppError(
      "Faculty with this code already exists at this institution",
      409,
    );
  }

  return Faculty.create(input);
};

export const listFaculties = async (institutionId: string) => {
  return Faculty.find({ institution: institutionId, isActive: true }).sort({
    name: 1,
  });
};

export const getFacultyById = async (id: string) => {
  const faculty = await Faculty.findById(id);
  if (!faculty) {
    throw new AppError("Faculty not found", 404);
  }
  return faculty;
};

export const updateFaculty = async (id: string, input: UpdateFacultyInput) => {
  const faculty = await Faculty.findByIdAndUpdate(id, input, {
    new: true,
    runValidators: true,
  });
  if (!faculty) {
    throw new AppError("Faculty not found", 404);
  }
  return faculty;
};

export const deleteFaculty = async (id: string) => {
  const faculty = await Faculty.findByIdAndUpdate(
    id,
    { isActive: false },
    { new: true },
  );
  if (!faculty) {
    throw new AppError("Faculty not found", 404);
  }
  return faculty;
};
