import mongoose, { Schema, type Document, type Model } from "mongoose";

export type ProcessingStatus =
  | "pending"
  | "processing"
  | "completed"
  | "failed";
export type ExamType = "cat1" | "cat2" | "ue" | "assignment" | "missed_cat";

export interface IPastPaper extends Document {
  course: mongoose.Types.ObjectId;
  year: number;
  title?: string;
  semester: number;
  examType: ExamType;
  section?: string;
  uploadedBy: mongoose.Types.ObjectId;
  cloudinaryUrl: string;
  cloudinaryPublicId: string;
  processingStatus: ProcessingStatus;
  processingError?: string;
  generatedQuestions: mongoose.Types.ObjectId[];
}

const pastPaperSchema = new Schema<IPastPaper>(
  {
    course: { type: Schema.Types.ObjectId, ref: "Course", required: true },
    year: {
      type: Number,
      required: true,
      min: 2000,
      max: new Date().getFullYear(),
    },
    title: { type: String, trim: true },
    semester: { type: Number, required: true, min: 1, max: 2 },
    examType: {
      type: String,
      enum: ["cat1", "cat2", "ue", "assignment", "missed_cat"],
      required: true,
    },
    section: { type: String, trim: true, uppercase: true },
    uploadedBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
    cloudinaryUrl: { type: String, required: true },
    cloudinaryPublicId: { type: String, required: true },
    processingStatus: {
      type: String,
      enum: ["pending", "processing", "completed", "failed"],
      default: "pending",
    },
    processingError: { type: String },
    generatedQuestions: [{ type: Schema.Types.ObjectId, ref: "Question" }],
  },
  { timestamps: true },
);

pastPaperSchema.index({ course: 1, year: -1, semester: 1 });
pastPaperSchema.index({ processingStatus: 1 });

export const PastPaper: Model<IPastPaper> = mongoose.model<IPastPaper>(
  "PastPaper",
  pastPaperSchema,
);
