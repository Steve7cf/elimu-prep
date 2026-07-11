import type { Request, Response } from "express";
import { catchAsync } from "../utils/catchAsync.js";
import * as courseService from "../services/course.service.js";

export const createCourse = catchAsync(async (req: Request, res: Response) => {
  const course = await courseService.createCourse(req.body, req.user!.id);
  res.status(201).json({ course });
});

export const listCourses = catchAsync(async (req: Request, res: Response) => {
  const institution =
    typeof req.query.institution === "string"
      ? req.query.institution
      : undefined;
  const courses = await courseService.listCourses(institution);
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
