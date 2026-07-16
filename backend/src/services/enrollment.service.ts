import { Enrollment } from "../models/Enrollment.js";
import { AppError } from "../utils/AppError.js";

export const getMyEnrollment = async (studentId: string) => {
  return Enrollment.findOne({ student: studentId, status: "active" });
};

export const createMyEnrollment = async (
  studentId: string,
  input: { program: string; year: number; semester: number },
) => {
  const existing = await Enrollment.findOne({
    student: studentId,
    status: "active",
  });
  if (existing) throw new AppError("Enrollment already exists", 409);

  return Enrollment.create({
    student: studentId,
    program: input.program,
    year: input.year,
    semester: input.semester,
  });
};
