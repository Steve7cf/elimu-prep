import { Course } from "../models/Course.model.js";
import { AppError } from "../utils/AppError.js";
import type {
  CreateCourseInput,
  UpdateCourseInput,
} from "../validators/course.validator.js";

export const createCourse = async (
  input: CreateCourseInput,
  instructorId: string,
) => {
  const existing = await Course.findOne({
    institution: input.institution,
    code: input.code,
  });

  if (existing) {
    throw new AppError(
      "Course with this code already exists at this institution",
      409,
    );
  }

  return Course.create({ ...input, instructors: [instructorId] });
};

export const listCourses = async (institution?: string) => {
  const filter = institution
    ? { institution, isActive: true }
    : { isActive: true };
  return Course.find(filter).sort({ name: 1 });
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
