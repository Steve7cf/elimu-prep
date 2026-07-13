import { Question } from "../models/Question.model.js";
import { Course } from "../models/Course.model.js";
import { AppError } from "../utils/AppError.js";
import type {
  CreateQuestionInput,
  UpdateQuestionInput,
} from "../validators/question.validator.js";

export const createQuestion = async (
  input: CreateQuestionInput,
  createdBy: string,
) => {
  const course = await Course.findById(input.course);

  if (!course) {
    throw new AppError("Course not found", 404);
  }

  const question = await Question.create({
    ...input,
    source: "manual",
    approved: false,
    createdBy,
  });

  course.questionBank.push(question._id);
  await course.save();

  return question;
};

export const listQuestions = async (
  courseId: string,
  options: { topic?: string; approvedOnly: boolean; pastPaper?: string },
) => {
  const filter: Record<string, unknown> = { course: courseId };

  if (options.topic) filter.topic = options.topic;
  if (options.approvedOnly) filter.approved = true;
  if (options.pastPaper) filter.pastPaper = options.pastPaper; // NEW

  return Question.find(filter).sort({ createdAt: -1 });
};

export const getQuestionById = async (id: string) => {
  const question = await Question.findById(id);

  if (!question) {
    throw new AppError("Question not found", 404);
  }

  return question;
};

export const updateQuestion = async (
  id: string,
  input: UpdateQuestionInput,
) => {
  const question = await Question.findByIdAndUpdate(id, input, {
    new: true,
    runValidators: true,
  });

  if (!question) {
    throw new AppError("Question not found", 404);
  }

  return question;
};

export const approveQuestion = async (id: string, approvedBy: string) => {
  const question = await Question.findByIdAndUpdate(
    id,
    { approved: true, approvedBy },
    { new: true },
  );

  if (!question) {
    throw new AppError("Question not found", 404);
  }

  return question;
};

export const deleteQuestion = async (id: string) => {
  const question = await Question.findByIdAndDelete(id);

  if (!question) {
    throw new AppError("Question not found", 404);
  }

  await Course.findByIdAndUpdate(question.course, {
    $pull: { questionBank: question._id },
  });

  return question;
};
