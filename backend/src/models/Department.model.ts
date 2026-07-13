import mongoose, { Schema, type Document, type Model } from "mongoose";

export interface IDepartment extends Document {
  name: string;
  code: string;
  faculty: mongoose.Types.ObjectId;
  isActive: boolean;
}

const departmentSchema = new Schema<IDepartment>(
  {
    name: { type: String, required: true, trim: true },
    code: { type: String, required: true, trim: true, uppercase: true },
    faculty: { type: Schema.Types.ObjectId, ref: "Faculty", required: true },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true },
);

departmentSchema.index({ faculty: 1, code: 1 }, { unique: true });

export const Department: Model<IDepartment> = mongoose.model<IDepartment>(
  "Department",
  departmentSchema,
);
