import type { Request, Response } from "express";
import { catchAsync } from "../utils/catchAsync.js";
import { AppError } from "../utils/AppError.js";
import * as pastPaperService from "../services/pastPaper.service.js";

export const uploadPastPaper = catchAsync(
  async (req: Request<{ courseId: string }>, res: Response) => {
    if (!req.file) {
      throw new AppError("No file uploaded", 400);
    }

    const year = Number(req.body.year);
    if (!year || year < 2000 || year > new Date().getFullYear()) {
      throw new AppError("Invalid year", 400);
    }

    const paper = await pastPaperService.uploadPastPaper(
      req.file.buffer,
      req.params.courseId,
      year,
      req.user!.id,
    );

    res.status(201).json({ paper });
  },
);

export const generateQuestions = catchAsync(
  async (req: Request<{ id: string }>, res: Response) => {
    const paper = await pastPaperService.triggerQuestionGeneration(
      req.params.id,
      req.user!.id,
    );
    res.status(200).json({ paper });
  },
);

export const getPastPaper = catchAsync(
  async (req: Request<{ id: string }>, res: Response) => {
    const paper = await pastPaperService.getPastPaper(req.params.id);
    res.status(200).json({ paper });
  },
);

export const listPastPapers = catchAsync(
  async (req: Request<{ courseId: string }>, res: Response) => {
    const papers = await pastPaperService.listPastPapers(req.params.courseId);
    res.status(200).json({ papers });
  },
);
