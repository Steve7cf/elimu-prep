import mongoose, { Schema, type Document, type Model } from "mongoose";

export interface IFaculty extends Document {
  name: string;
  code: string;
  institution: mongoose.Types.ObjectId;
  isActive: boolean;
}

const facultySchema = new Schema<IFaculty>(
  {
    name: { type: String, required: true, trim: true },
    code: { type: String, required: true, trim: true, uppercase: true },
    institution: {
      type: Schema.Types.ObjectId,
      ref: "Institution",
      required: true,
    },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true },
);

facultySchema.index({ institution: 1, code: 1 }, { unique: true });

export const Faculty: Model<IFaculty> = mongoose.model<IFaculty>(
  "Faculty",
  facultySchema,
);
