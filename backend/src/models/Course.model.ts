import mongoose, { Schema, type Document, type Model } from "mongoose";

export interface ICourse extends Document {
  name: string;
  code: string;
  program: mongoose.Types.ObjectId;
  yearOfStudy: number;
  semester: number;
  creditHours: number;
  instructors: mongoose.Types.ObjectId[];
  questionBank: mongoose.Types.ObjectId[];
  isActive: boolean;
}

const courseSchema = new Schema<ICourse>(
  {
    name: { type: String, required: true, trim: true },
    code: { type: String, required: true, trim: true, uppercase: true },
    program: { type: Schema.Types.ObjectId, ref: "Program", required: true },
    yearOfStudy: { type: Number, required: true, min: 1, max: 7 },
    semester: { type: Number, required: true, min: 1, max: 2 },
    creditHours: { type: Number, required: true, min: 1, max: 12, default: 3 },
    instructors: [{ type: Schema.Types.ObjectId, ref: "User" }],
    questionBank: [{ type: Schema.Types.ObjectId, ref: "Question" }],
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true },
);

courseSchema.index({ program: 1, code: 1 }, { unique: true });
courseSchema.index({ program: 1, yearOfStudy: 1, semester: 1 });

export const Course: Model<ICourse> = mongoose.model<ICourse>(
  "Course",
  courseSchema,
);
