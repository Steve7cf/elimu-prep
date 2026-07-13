import mongoose, { Schema, type Document, type Model } from "mongoose";

export type QuestionSource = "ai" | "manual";

export interface IQuestion extends Document {
  course: mongoose.Types.ObjectId;
  pastPaper?: mongoose.Types.ObjectId; // NEW — undefined for manually-authored questions
  topic: string;
  text: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  source: QuestionSource;
  approved: boolean;
  createdBy: mongoose.Types.ObjectId;
  approvedBy?: mongoose.Types.ObjectId;
}

const questionSchema = new Schema<IQuestion>(
  {
    course: { type: Schema.Types.ObjectId, ref: "Course", required: true },
    pastPaper: { type: Schema.Types.ObjectId, ref: "PastPaper" }, // NEW, not required — manual questions have none
    topic: { type: String, required: true, trim: true },
    text: { type: String, required: true, trim: true },
    options: {
      type: [String],
      required: true,
      validate: {
        validator: (arr: string[]) => arr.length === 4,
        message: "Question must have exactly 4 options",
      },
    },
    correctIndex: {
      type: Number,
      required: true,
      min: 0,
      max: 3,
    },
    explanation: { type: String, required: true, trim: true },
    source: { type: String, enum: ["ai", "manual"], required: true },
    approved: { type: Boolean, default: false },
    createdBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
    approvedBy: { type: Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true },
);

questionSchema.index({ course: 1, topic: 1 });
questionSchema.index({ course: 1, approved: 1 });
questionSchema.index({ pastPaper: 1 }); // NEW — this is now the primary lookup for question review

export const Question: Model<IQuestion> = mongoose.model<IQuestion>(
  "Question",
  questionSchema,
);
