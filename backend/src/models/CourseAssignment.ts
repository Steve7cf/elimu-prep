import mongoose, { Schema, type Document, type Model } from "mongoose";

export interface ICourseAssignment extends Document {
  course: mongoose.Types.ObjectId;
  instructor: mongoose.Types.ObjectId;
  year: number;
  semester: number;
  assignedAt: Date;
  isActive: boolean;
}

const courseAssignmentSchema = new Schema<ICourseAssignment>(
  {
    course: { type: Schema.Types.ObjectId, ref: "Course", required: true },
    instructor: { type: Schema.Types.ObjectId, ref: "User", required: true },
    year: { type: Number, required: true, min: 1, max: 7 },
    semester: { type: Number, required: true, min: 1, max: 2 },
    assignedAt: { type: Date, default: Date.now },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true },
);

courseAssignmentSchema.index(
  { course: 1, instructor: 1, year: 1, semester: 1 },
  { unique: true },
);
courseAssignmentSchema.index({ instructor: 1, isActive: 1 });

export const CourseAssignment: Model<ICourseAssignment> =
  mongoose.model<ICourseAssignment>("CourseAssignment", courseAssignmentSchema);
