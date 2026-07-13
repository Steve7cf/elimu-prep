import { Course } from "../models/Course.model.js";
import { Program } from "../models/Program.model.js";
import { AppError } from "../utils/AppError.js";
import type {
  CreateCourseInput,
  UpdateCourseInput,
} from "../validators/course.validator.js";

export const createCourse = async (
  input: CreateCourseInput,
  instructorId: string,
) => {
  const program = await Program.findById(input.program);
  if (!program || !program.isActive) {
    throw new AppError("Invalid program", 400);
  }

  const existing = await Course.findOne({
    program: input.program,
    code: input.code.toUpperCase(),
  });

  if (existing) {
    throw new AppError(
      "Course with this code already exists in this program",
      409,
    );
  }

  return Course.create({ ...input, instructors: [instructorId] });
};

export const listCourses = async (
  programId: string,
  filters: { yearOfStudy?: number; semester?: number },
) => {
  const filter: Record<string, unknown> = {
    program: programId,
    isActive: true,
  };
  if (filters.yearOfStudy) filter.yearOfStudy = filters.yearOfStudy;
  if (filters.semester) filter.semester = filters.semester;

  return Course.find(filter).sort({ yearOfStudy: 1, semester: 1, name: 1 });
};

export const getCourseById = async (id: string) => {
  const course = await Course.findById(id);

  if (!course) {
    throw new AppError("Course not found", 404);
  }

  return course;
};

export const updateCourse = async (id: string, input: UpdateCourseInput) => {
  const course = await Course.findByIdAndUpdate(id, input, {
    new: true,
    runValidators: true,
  });

  if (!course) {
    throw new AppError("Course not found", 404);
  }

  return course;
};

export const deleteCourse = async (id: string) => {
  const course = await Course.findByIdAndUpdate(
    id,
    { isActive: false },
    { new: true },
  );

  if (!course) {
    throw new AppError("Course not found", 404);
  }

  return course;
};
