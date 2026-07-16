import mongoose from "mongoose";
import dotenv from "dotenv";
import { Institution } from "../models/Institution.model";
import { Faculty } from "../models/Faculty.model";
import { Department } from "../models/Department.model";

dotenv.config();

const FACULTIES = [
  {
    name: "Faculty of Computing, Management and Social Sciences",
    code: "FCMSS",
    departments: [
      { name: "Department of Computing and IT", code: "CIT" },
      { name: "Department of Business and Management", code: "BM" },
      { name: "Department of Social Sciences", code: "SS" },
    ],
  },
  {
    name: "Faculty of Allied Health Sciences",
    code: "FAHS",
    departments: [
      { name: "Department of Clinical Medicine", code: "CM" },
      { name: "Department of Pharmaceutical Sciences", code: "PS" },
      { name: "Department of Medical Laboratory", code: "ML" },
    ],
  },
  {
    name: "Faculty of Education and Legal Studies",
    code: "FELS",
    departments: [
      { name: "Department of Arts with Education", code: "AWE" },
      { name: "Department of Science with Education", code: "SWE" },
      { name: "Department of Legal Studies", code: "LS" },
    ],
  },
  {
    name: "Faculty of Medicine and Pharmaceutical Sciences",
    code: "FMPS",
    departments: [
      { name: "Department of Pharmacy", code: "PHAR" },
      { name: "Department of Medical Laboratory Science", code: "MLS" },
      { name: "Department of Biomedical Sciences", code: "BMS" },
      { name: "Department of Clinical Science", code: "CS" },
      {
        name: "Department of Community Medicine and Public Health",
        code: "CMPH",
      },
      { name: "Department of Human Anatomy", code: "ANAT" },
      {
        name: "Department of ENT, Ophthalmology, Anesthesia and Radiology",
        code: "ENTOAR",
      },
      { name: "Department of Medical Subspecialties", code: "MSUB" },
      { name: "Department of Human Physiology", code: "PHYS" },
      { name: "Department of Microbiology", code: "MICRO" },
      { name: "Department of Obstetrics and Gynaecology", code: "OBGYN" },
      { name: "Department of Pharmacology", code: "PHCOL" },
      { name: "Department of Pathology", code: "PATH" },
      { name: "Department of Orthopedics and Trauma", code: "ORTHO" },
      { name: "Department of Pediatric and Child Health", code: "PEDS" },
    ],
  },
];

async function seedFaculties() {
  await mongoose.connect(process.env.MONGODB_URI as string);

  const institution = await Institution.findOne({ shortName: "KIUT" });
  if (!institution) {
    console.error("Institution KIUT not found. Run seedAdmin.ts first.");
    await mongoose.disconnect();
    return;
  }

  for (const facultyData of FACULTIES) {
    let faculty = await Faculty.findOne({
      code: facultyData.code,
      institution: institution._id,
    });

    if (!faculty) {
      faculty = await Faculty.create({
        name: facultyData.name,
        code: facultyData.code,
        institution: institution._id,
      });
      console.log("Faculty created:", faculty.name);
    } else {
      console.log("Faculty already exists:", faculty.name);
    }

    for (const dept of facultyData.departments) {
      const existingDept = await Department.findOne({
        code: dept.code,
        faculty: faculty._id,
      });

      if (!existingDept) {
        await Department.create({
          name: dept.name,
          code: dept.code,
          faculty: faculty._id,
        });
        console.log("  Department created:", dept.name);
      } else {
        console.log("  Department already exists:", dept.name);
      }
    }
  }

  await mongoose.disconnect();
  console.log("Done.");
}

seedFaculties().catch((err) => {
  console.error(err);
  process.exit(1);
});
