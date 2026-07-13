import type { Request, Response } from "express";
import { catchAsync } from "../utils/catchAsync.js";
import { AppError } from "../utils/AppError.js";
import * as facultyService from "../services/faculty.service.js";

export const createFaculty = catchAsync(async (req: Request, res: Response) => {
  const faculty = await facultyService.createFaculty(req.body);
  res.status(201).json({ faculty });
});

export const listFaculties = catchAsync(async (req: Request, res: Response) => {
  const institutionId =
    typeof req.query.institution === "string"
      ? req.query.institution
      : undefined;

  if (!institutionId) {
    throw new AppError("institution query param is required", 400);
  }

  const faculties = await facultyService.listFaculties(institutionId);
  res.status(200).json({ faculties });
});

export const getFaculty = catchAsync(
  async (req: Request<{ id: string }>, res: Response) => {
    const faculty = await facultyService.getFacultyById(req.params.id);
    res.status(200).json({ faculty });
  },
);

export const updateFaculty = catchAsync(
  async (req: Request<{ id: string }>, res: Response) => {
    const faculty = await facultyService.updateFaculty(req.params.id, req.body);
    res.status(200).json({ faculty });
  },
);

export const deleteFaculty = catchAsync(
  async (req: Request<{ id: string }>, res: Response) => {
    await facultyService.deleteFaculty(req.params.id);
    res.status(204).send();
  },
);
