import type { Request, Response } from "express";
import { catchAsync } from "../utils/catchAsync.js";
import { AppError } from "../utils/AppError.js";
import * as programService from "../services/program.service.js";

export const createProgram = catchAsync(async (req: Request, res: Response) => {
  const program = await programService.createProgram(req.body);
  res.status(201).json({ program });
});

export const listPrograms = catchAsync(async (req: Request, res: Response) => {
  const departmentId =
    typeof req.query.department === "string" ? req.query.department : undefined;
  const level =
    typeof req.query.level === "string" ? req.query.level : undefined;

  if (!departmentId) {
    throw new AppError("department query param is required", 400);
  }

  const programs = await programService.listPrograms(departmentId, level);
  res.status(200).json({ programs });
});

export const getProgram = catchAsync(
  async (req: Request<{ id: string }>, res: Response) => {
    const program = await programService.getProgramById(req.params.id);
    res.status(200).json({ program });
  },
);

export const updateProgram = catchAsync(
  async (req: Request<{ id: string }>, res: Response) => {
    const program = await programService.updateProgram(req.params.id, req.body);
    res.status(200).json({ program });
  },
);

export const deleteProgram = catchAsync(
  async (req: Request<{ id: string }>, res: Response) => {
    await programService.deleteProgram(req.params.id);
    res.status(204).send();
  },
);
