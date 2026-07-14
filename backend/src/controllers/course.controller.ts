import type { Request, Response } from "express";
import { catchAsync } from "../utils/catchAsync.js";
import { AppError } from "../utils/AppError.js";
import * as courseService from "../services/course.service.js";

export const createCourse = catchAsync(async (req: Request, res: Response) => {
  const course = await courseService.createCourse(req.body, req.user!.id);
  res.status(201).json({ course });
});

export const listCourses = catchAsync(async (req: Request, res: Response) => {
  const programId =
    typeof req.query.program === "string" ? req.query.program : undefined;

  if (!programId) {
    throw new AppError("program query param is required", 400);
  }

  const yearOfStudy = req.query.yearOfStudy
    ? Number(req.query.yearOfStudy)
    : undefined;
  const semester = req.query.semester ? Number(req.query.semester) : undefined;

  const courses = await courseService.listCourses(programId, {
    yearOfStudy,
    semester,
  });
  res.status(200).json({ courses });
});

export const getCourse = catchAsync(
  async (req: Request<{ id: string }>, res: Response) => {
    const course = await courseService.getCourseById(req.params.id);
    res.status(200).json({ course });
  },
);

export const updateCourse = catchAsync(
  async (req: Request<{ id: string }>, res: Response) => {
    const course = await courseService.updateCourse(req.params.id, req.body);
    res.status(200).json({ course });
  },
);

export const deleteCourse = catchAsync(
  async (req: Request<{ id: string }>, res: Response) => {
    await courseService.deleteCourse(req.params.id);
    res.status(204).send();
  },
);

export const assignInstructor = catchAsync(
  async (req: Request<{ id: string }>, res: Response) => {
    const assignment = await courseService.assignInstructor(
      req.params.id,
      req.body,
    );
    res.status(201).json({ assignment });
  },
);

export const listAssignments = catchAsync(
  async (req: Request<{ id: string }>, res: Response) => {
    const assignments = await courseService.listAssignments(req.params.id);
    res.status(200).json({ assignments });
  },
);

export const unassignInstructor = catchAsync(
  async (req: Request<{ id: string; assignmentId: string }>, res: Response) => {
    await courseService.unassignInstructor(req.params.assignmentId);
    res.status(204).send();
  },
);

export const listMyCourses = catchAsync(async (req: Request, res: Response) => {
  const yearOfStudy = req.query.year ? Number(req.query.year) : undefined;
  const semester = req.query.semester ? Number(req.query.semester) : undefined;

  const courses = await courseService.listCoursesForInstructor(req.user!.id, {
    yearOfStudy,
    semester,
  });
  res.status(200).json({ courses });
});
