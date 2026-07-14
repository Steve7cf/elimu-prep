import type { Request, Response } from "express";
import { catchAsync } from "../utils/catchAsync.js";
import { AppError } from "../utils/AppError.js";
import * as pastPaperService from "../services/pastPaper.service.js";
import type { ExamType } from "../models/PastPaper.model.js";

const VALID_EXAM_TYPES: ExamType[] = [
  "cat1",
  "cat2",
  "ue",
  "assignment",
  "missed_cat",
];

export const uploadPastPaper = catchAsync(
  async (req: Request<{ courseId: string }>, res: Response) => {
    if (!req.file) {
      throw new AppError("No file uploaded", 400);
    }

    const year = Number(req.body.year);
    if (!year || year < 2000 || year > new Date().getFullYear()) {
      throw new AppError("Invalid year", 400);
    }

    const semester = Number(req.body.semester);
    if (![1, 2].includes(semester)) {
      throw new AppError("Invalid semester", 400);
    }

    const examType = req.body.examType as ExamType;
    if (!VALID_EXAM_TYPES.includes(examType)) {
      throw new AppError("Invalid exam type", 400);
    }

    const paper = await pastPaperService.uploadPastPaper({
      buffer: req.file.buffer,
      courseId: req.params.courseId,
      year,
      semester,
      examType,
      section: req.body.section,
      uploadedBy: req.user!.id,
    });

    res.status(201).json({ paper });
  },
);

export const updatePastPaper = catchAsync(
  async (req: Request<{ id: string }>, res: Response) => {
    const paper = await pastPaperService.updatePastPaper(req.params.id, {
      title: req.body.title,
    });
    res.status(200).json({ paper });
  },
);

export const deletePastPaper = catchAsync(
  async (req: Request<{ id: string }>, res: Response) => {
    await pastPaperService.deletePastPaper(req.params.id);
    res.status(204).send();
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
    const year = req.query.year ? Number(req.query.year) : undefined;
    const semester = req.query.semester
      ? Number(req.query.semester)
      : undefined;
    const examType =
      typeof req.query.examType === "string"
        ? (req.query.examType as ExamType)
        : undefined;

    const papers = await pastPaperService.listPastPapers(req.params.courseId, {
      year,
      semester,
      examType,
    });

    res.status(200).json({ papers });
  },
);
