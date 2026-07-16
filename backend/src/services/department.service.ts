import { Department } from "../models/Department.model.js";
import { Faculty } from "../models/Faculty.model.js";
import { AppError } from "../utils/AppError.js";
import type {
  CreateDepartmentInput,
  UpdateDepartmentInput,
} from "../validators/department.validator.js";

export const createDepartment = async (input: CreateDepartmentInput) => {
  const faculty = await Faculty.findById(input.faculty);
  if (!faculty || !faculty.isActive) {
    throw new AppError("Invalid faculty", 400);
  }

  const existing = await Department.findOne({
    faculty: input.faculty,
    code: input.code.toUpperCase(),
  });
  if (existing) {
    throw new AppError(
      "Department with this code already exists in this faculty",
      409,
    );
  }

  return Department.create(input);
};

export const listDepartments = async (facultyId: string) => {
  return Department.find({ faculty: facultyId, isActive: true }).sort({
    name: 1,
  });
};

export const getDepartmentById = async (id: string) => {
  const department = await Department.findById(id).populate("faculty");
  if (!department) {
    throw new AppError("Department not found", 404);
  }
  return department;
};

export const updateDepartment = async (
  id: string,
  input: UpdateDepartmentInput,
) => {
  const department = await Department.findByIdAndUpdate(id, input, {
    new: true,
    runValidators: true,
  });
  if (!department) {
    throw new AppError("Department not found", 404);
  }
  return department;
};

export const deleteDepartment = async (id: string) => {
  const department = await Department.findByIdAndUpdate(
    id,
    { isActive: false },
    { new: true },
  );
  if (!department) {
    throw new AppError("Department not found", 404);
  }
  return department;
};
