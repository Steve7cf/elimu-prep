import type { Request, Response } from "express";
import { catchAsync } from "../utils/catchAsync.js";
import * as enrollmentService from "../services/enrollment.service.js";

export const getMyEnrollment = catchAsync(
  async (req: Request, res: Response) => {
    const enrollment = await enrollmentService.getMyEnrollment(req.user!.id);
    res.status(200).json({ enrollment });
  },
);

export const createMyEnrollment = catchAsync(
  async (req: Request, res: Response) => {
    const enrollment = await enrollmentService.createMyEnrollment(
      req.user!.id,
      req.body,
    );
    res.status(201).json({ enrollment });
  },
);
