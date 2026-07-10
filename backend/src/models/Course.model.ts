import mongoose, { Schema, type Document, type Model } from "mongoose";

export interface ICourse extends Document {
  name: string;
  code: string;
  institution: string;
  instructors: mongoose.Types.ObjectId[];
  questionBank: mongoose.Types.ObjectId[];
  isActive: boolean;
}

const courseSchema = new Schema<ICourse>(
  {
    name: { type: String, required: true, trim: true },
    code: { type: String, required: true, trim: true, uppercase: true },
    institution: { type: String, required: true, trim: true },
    instructors: [{ type: Schema.Types.ObjectId, ref: "User" }],
    questionBank: [{ type: Schema.Types.ObjectId, ref: "Question" }],
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true },
);

courseSchema.index({ institution: 1, code: 1 }, { unique: true });

export const Course: Model<ICourse> = mongoose.model<ICourse>(
  "Course",
  courseSchema,
);
