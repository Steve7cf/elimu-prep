import mongoose, { Schema, type Document, type Model } from "mongoose";

export type ProgramLevel =
  | "certificate"
  | "diploma"
  | "bachelor"
  | "masters"
  | "phd";

export interface IProgram extends Document {
  name: string;
  code: string;
  level: ProgramLevel;
  department: mongoose.Types.ObjectId;
  durationYears: number;
  totalSemesters: number;
  isActive: boolean;
}

const programSchema = new Schema<IProgram>(
  {
    name: { type: String, required: true, trim: true },
    code: { type: String, required: true, trim: true, uppercase: true },
    level: {
      type: String,
      enum: ["certificate", "diploma", "bachelor", "masters", "phd"],
      required: true,
    },
    department: {
      type: Schema.Types.ObjectId,
      ref: "Department",
      required: true,
    },
    durationYears: { type: Number, required: true, min: 1, max: 7 },
    totalSemesters: { type: Number, required: true, min: 1, max: 14 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true },
);

programSchema.index({ department: 1, code: 1 }, { unique: true });

export const Program: Model<IProgram> = mongoose.model<IProgram>(
  "Program",
  programSchema,
);
