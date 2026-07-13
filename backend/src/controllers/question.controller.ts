import type { Request, Response } from "express";
import { catchAsync } from "../utils/catchAsync.js";
import * as questionService from "../services/question.service.js";

export const createQuestion = catchAsync(
  async (req: Request<{ courseId: string }>, res: Response) => {
    const question = await questionService.createQuestion(
      { ...req.body, course: req.params.courseId },
      req.user!.id,
    );
    res.status(201).json({ question });
  },
);

export const listQuestions = catchAsync(
  async (req: Request<{ courseId: string }>, res: Response) => {
    const topic =
      typeof req.query.topic === "string" ? req.query.topic : undefined;
    const pastPaper =
      typeof req.query.pastPaper === "string" ? req.query.pastPaper : undefined; // NEW
    const approvedOnly = req.user!.role === "student";

    const questions = await questionService.listQuestions(req.params.courseId, {
      topic,
      approvedOnly,
      pastPaper, // NEW
    });

    res.status(200).json({ questions });
  },
);

export const getQuestion = catchAsync(
  async (req: Request<{ id: string }>, res: Response) => {
    const question = await questionService.getQuestionById(req.params.id);
    res.status(200).json({ question });
  },
);

export const updateQuestion = catchAsync(
  async (req: Request<{ id: string }>, res: Response) => {
    const question = await questionService.updateQuestion(
      req.params.id,
      req.body,
    );
    res.status(200).json({ question });
  },
);

export const approveQuestion = catchAsync(
  async (req: Request<{ id: string }>, res: Response) => {
    const question = await questionService.approveQuestion(
      req.params.id,
      req.user!.id,
    );
    res.status(200).json({ question });
  },
);

export const deleteQuestion = catchAsync(
  async (req: Request<{ id: string }>, res: Response) => {
    await questionService.deleteQuestion(req.params.id);
    res.status(204).send();
  },
);
