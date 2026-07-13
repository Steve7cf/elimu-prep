import mongoose from "mongoose";
import dotenv from "dotenv";
import { Institution } from "../models/Institution.model.js";

dotenv.config();

const seedInstitutions = async () => {
  await mongoose.connect(process.env.MONGODB_URI as string);

  await Institution.findOneAndUpdate(
    { shortName: "KIUT" },
    {
      name: "Kampala International University in Tanzania",
      shortName: "KIUT",
      ownership: "private",
      status: "chartered",
      region: "Dar es Salaam",
      country: "Tanzania",
      website: "https://kiut.ac.tz",
      isActive: true,
    },
    { upsert: true, new: true },
  );

  console.log("Seeded KIUT as first institution.");
  console.log(
    "Additional institutions can be added via POST /api/institutions (admin only) or by running a TCU-list import script once the official PDF parser is built.",
  );

  await mongoose.disconnect();
};

seedInstitutions().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
