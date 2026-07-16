// scripts/seedAdmin.ts
import mongoose from "mongoose";
import dotenv from "dotenv";
import { User } from "../models/User.model";
import { Institution } from "../models/Institution.model";

dotenv.config();

async function seedAdmin() {
  await mongoose.connect(process.env.MONGODB_URI as string);

  const existingAdmin = await User.findOne({ email: "admin@elimuprep.com" });
  if (existingAdmin) {
    console.log("Admin already exists:", existingAdmin.email);
    await mongoose.disconnect();
    return;
  }

  let institution = await Institution.findOne({ shortName: "KIUT" });
  if (!institution) {
    institution = await Institution.create({
      name: "Kampala International University Tanzania",
      shortName: "KIUT",
      ownership: "private",
      status: "accredited",
      region: "Dar es Salaam",
      country: "Tanzania",
    });
    console.log("Institution created:", institution.name);
  }

  const admin = await User.create({
    name: "Steve Bazaar",
    email: "admin@elimuprep.com",
    password: "7cf@ElimuPrep#",
    role: "admin",
    institution: institution._id,
    isActive: true,
  });

  console.log("Admin created:", admin.email, admin._id.toString());
  await mongoose.disconnect();
}

seedAdmin().catch((err) => {
  console.error(err);
  process.exit(1);
});
