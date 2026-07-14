import { Course } from "../models/Course.model.js";
import { Program } from "../models/Program.model.js";
import { CourseAssignment } from "../models/CourseAssignment.js";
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

  const course = await Course.create(input);

  await CourseAssignment.create({
    course: course.id,
    instructor: instructorId,
    year: input.yearOfStudy,
    semester: input.semester,
  });

  return course;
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

export const assignInstructor = async (
  courseId: string,
  input: { instructor: string; year: number; semester: number },
) => {
  const course = await Course.findById(courseId);
  if (!course) {
    throw new AppError("Course not found", 404);
  }

  const existing = await CourseAssignment.findOne({
    course: courseId,
    instructor: input.instructor,
    year: input.year,
    semester: input.semester,
  });
  if (existing) {
    throw new AppError(
      "Instructor already assigned for this year/semester",
      409,
    );
  }

  return CourseAssignment.create({
    course: courseId,
    instructor: input.instructor,
    year: input.year,
    semester: input.semester,
  });
};

export const listAssignments = async (courseId: string) => {
  return CourseAssignment.find({ course: courseId, isActive: true })
    .populate("instructor", "name email")
    .sort({ year: -1, semester: -1 });
};

export const unassignInstructor = async (assignmentId: string) => {
  const assignment = await CourseAssignment.findByIdAndUpdate(
    assignmentId,
    { isActive: false },
    { new: true },
  );
  if (!assignment) {
    throw new AppError("Assignment not found", 404);
  }
  return assignment;
};

export const listCoursesForInstructor = async (
  instructorId: string,
  filters: { yearOfStudy?: number; semester?: number },
) => {
  const assignmentFilter: Record<string, unknown> = {
    instructor: instructorId,
    isActive: true,
  };
  if (filters.yearOfStudy) assignmentFilter.year = filters.yearOfStudy;
  if (filters.semester) assignmentFilter.semester = filters.semester;

  const assignments =
    await CourseAssignment.find(assignmentFilter).select("course");
  const courseIds = assignments.map((a) => a.course);

  return Course.find({ _id: { $in: courseIds }, isActive: true }).sort({
    yearOfStudy: 1,
    semester: 1,
    name: 1,
  });
};
