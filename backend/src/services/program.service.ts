import { Program } from "../models/Program.model.js";
import { Department } from "../models/Department.model.js";
import { AppError } from "../utils/AppError.js";
import type {
  CreateProgramInput,
  UpdateProgramInput,
} from "../validators/program.validator.js";

export const createProgram = async (input: CreateProgramInput) => {
  const department = await Department.findById(input.department);
  if (!department || !department.isActive) {
    throw new AppError("Invalid department", 400);
  }

  const existing = await Program.findOne({
    department: input.department,
    code: input.code.toUpperCase(),
  });
  if (existing) {
    throw new AppError(
      "Program with this code already exists in this department",
      409,
    );
  }

  return Program.create({
    ...input,
    totalSemesters: input.totalSemesters ?? input.durationYears * 2,
  });
};

export const listPrograms = async (departmentId: string, level?: string) => {
  const filter: Record<string, unknown> = {
    department: departmentId,
    isActive: true,
  };
  if (level) filter.level = level;
  return Program.find(filter).sort({ name: 1 });
};

export const getProgramById = async (id: string) => {
  const program = await Program.findById(id).populate({
    path: "department",
    populate: { path: "faculty" },
  });
  if (!program) {
    throw new AppError("Program not found", 404);
  }
  return program;
};

export const updateProgram = async (id: string, input: UpdateProgramInput) => {
  const program = await Program.findByIdAndUpdate(id, input, {
    new: true,
    runValidators: true,
  });
  if (!program) {
    throw new AppError("Program not found", 404);
  }
  return program;
};

export const deleteProgram = async (id: string) => {
  const program = await Program.findByIdAndUpdate(
    id,
    { isActive: false },
    { new: true },
  );
  if (!program) {
    throw new AppError("Program not found", 404);
  }
  return program;
};
