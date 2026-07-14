import mongoose, { Schema, type Document, type Model } from "mongoose";

export type EnrollmentStatus = "active" | "completed" | "withdrawn";

export interface IEnrollment extends Document {
  student: mongoose.Types.ObjectId;
  program: mongoose.Types.ObjectId;
  year: number;
  semester: number;
  joinedAt: Date;
  status: EnrollmentStatus;
}

const enrollmentSchema = new Schema<IEnrollment>(
  {
    student: { type: Schema.Types.ObjectId, ref: "User", required: true },
    program: { type: Schema.Types.ObjectId, ref: "Program", required: true },
    year: { type: Number, required: true, min: 1, max: 7 },
    semester: { type: Number, required: true, min: 1, max: 2 },
    joinedAt: { type: Date, default: Date.now },
    status: {
      type: String,
      enum: ["active", "completed", "withdrawn"],
      default: "active",
    },
  },
  { timestamps: true },
);

enrollmentSchema.index({ student: 1, program: 1 }, { unique: true });

export const Enrollment: Model<IEnrollment> = mongoose.model<IEnrollment>(
  "Enrollment",
  enrollmentSchema,
);
