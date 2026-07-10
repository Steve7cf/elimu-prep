import mongoose, { Schema, type Document, type Model } from "mongoose";

interface IAnswer {
  question: mongoose.Types.ObjectId;
  selectedIndex: number;
  isCorrect: boolean;
  timeSpentSeconds: number;
}

export interface IQuizSession extends Document {
  student: mongoose.Types.ObjectId;
  course: mongoose.Types.ObjectId;
  questions: mongoose.Types.ObjectId[];
  answers: IAnswer[];
  score: number;
  duration: number;
  status: "in_progress" | "completed" | "abandoned";
  startedAt: Date;
  completedAt?: Date;
}

const answerSchema = new Schema<IAnswer>(
  {
    question: { type: Schema.Types.ObjectId, ref: "Question", required: true },
    selectedIndex: { type: Number, required: true, min: 0, max: 3 },
    isCorrect: { type: Boolean, required: true },
    timeSpentSeconds: { type: Number, required: true, min: 0 },
  },
  { _id: false },
);

const quizSessionSchema = new Schema<IQuizSession>(
  {
    student: { type: Schema.Types.ObjectId, ref: "User", required: true },
    course: { type: Schema.Types.ObjectId, ref: "Course", required: true },
    questions: [
      { type: Schema.Types.ObjectId, ref: "Question", required: true },
    ],
    answers: [answerSchema],
    score: { type: Number, default: 0, min: 0, max: 100 },
    duration: { type: Number, default: 0, min: 0 },
    status: {
      type: String,
      enum: ["in_progress", "completed", "abandoned"],
      default: "in_progress",
    },
    startedAt: { type: Date, default: Date.now },
    completedAt: { type: Date },
  },
  { timestamps: true },
);

quizSessionSchema.index({ student: 1, course: 1, createdAt: -1 });
quizSessionSchema.index({ student: 1, status: 1 });

export const QuizSession: Model<IQuizSession> = mongoose.model<IQuizSession>(
  "QuizSession",
  quizSessionSchema,
);
