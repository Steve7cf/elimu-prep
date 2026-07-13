import mongoose, { Schema, type Document, type Model } from "mongoose";

export type InstitutionOwnership = "public" | "private";
export type InstitutionStatus = "accredited" | "chartered" | "provisional";

export interface IInstitution extends Document {
  name: string;
  shortName: string;
  ownership: InstitutionOwnership;
  status: InstitutionStatus;
  region: string;
  country: string;
  website?: string;
  isActive: boolean;
}

const institutionSchema = new Schema<IInstitution>(
  {
    name: { type: String, required: true, trim: true, unique: true },
    shortName: { type: String, required: true, trim: true, uppercase: true },
    ownership: { type: String, enum: ["public", "private"], required: true },
    status: {
      type: String,
      enum: ["accredited", "chartered", "provisional"],
      default: "accredited",
    },
    region: { type: String, required: true, trim: true },
    country: { type: String, required: true, trim: true, default: "Tanzania" },
    website: { type: String, trim: true },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true },
);

institutionSchema.index({ shortName: 1 }, { unique: true });
institutionSchema.index({ country: 1, region: 1 });

export const Institution: Model<IInstitution> = mongoose.model<IInstitution>(
  "Institution",
  institutionSchema,
);
