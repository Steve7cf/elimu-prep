import mongoose from "mongoose";
import dotenv from "dotenv";
import { Department } from "../models/Department.model";
import { Program, type ProgramLevel } from "../models/Program.model";

dotenv.config();

interface ProgramSeed {
  deptCode: string;
  name: string;
  code: string;
  level: ProgramLevel;
  durationYears: number;
  totalSemesters: number;
}

const PROGRAMS: ProgramSeed[] = [
  {
    deptCode: "BM",
    name: "Certificate in Business Administration",
    code: "CERTBA",
    level: "certificate",
    durationYears: 1,
    totalSemesters: 2,
  },
  {
    deptCode: "BM",
    name: "Certificate in Strategic Marketing Management",
    code: "CERTSMM",
    level: "certificate",
    durationYears: 1,
    totalSemesters: 2,
  },
  {
    deptCode: "BM",
    name: "Certificate in Human Resources Management",
    code: "CERTHRM",
    level: "certificate",
    durationYears: 1,
    totalSemesters: 2,
  },
  {
    deptCode: "BM",
    name: "Diploma in Human Resources Management",
    code: "DHRM",
    level: "diploma",
    durationYears: 2,
    totalSemesters: 4,
  },
  {
    deptCode: "BM",
    name: "Diploma in Business Administration",
    code: "DBA",
    level: "diploma",
    durationYears: 2,
    totalSemesters: 4,
  },
  {
    deptCode: "BM",
    name: "Diploma in Marketing Management",
    code: "DMM",
    level: "diploma",
    durationYears: 2,
    totalSemesters: 4,
  },
  {
    deptCode: "BM",
    name: "Diploma in Supplies and Procurement Management",
    code: "DSPM",
    level: "diploma",
    durationYears: 2,
    totalSemesters: 4,
  },
  {
    deptCode: "BM",
    name: "Bachelor of Business Administration (Accounting)",
    code: "BBAACC",
    level: "bachelor",
    durationYears: 3,
    totalSemesters: 6,
  },
  {
    deptCode: "BM",
    name: "Bachelor of Business Administration (Finance and Banking)",
    code: "BBAFB",
    level: "bachelor",
    durationYears: 3,
    totalSemesters: 6,
  },
  {
    deptCode: "BM",
    name: "Bachelor of Business Administration (Commerce)",
    code: "BBACOM",
    level: "bachelor",
    durationYears: 3,
    totalSemesters: 6,
  },
  {
    deptCode: "BM",
    name: "Bachelor of Business Administration (Supplies and Procurement Management)",
    code: "BBASPM",
    level: "bachelor",
    durationYears: 3,
    totalSemesters: 6,
  },
  {
    deptCode: "BM",
    name: "Bachelor of Business Administration (Marketing Management)",
    code: "BBAMM",
    level: "bachelor",
    durationYears: 3,
    totalSemesters: 6,
  },
  {
    deptCode: "BM",
    name: "Bachelor of Business Administration (Human Resources Management)",
    code: "BBAHRM",
    level: "bachelor",
    durationYears: 3,
    totalSemesters: 6,
  },

  {
    deptCode: "CIT",
    name: "Certificate in Information Technology",
    code: "CERTIT",
    level: "certificate",
    durationYears: 1,
    totalSemesters: 2,
  },
  {
    deptCode: "CIT",
    name: "Diploma in Computer Science",
    code: "DCS",
    level: "diploma",
    durationYears: 2,
    totalSemesters: 4,
  },
  {
    deptCode: "CIT",
    name: "Bachelor of Computer Science",
    code: "BSCS",
    level: "bachelor",
    durationYears: 4,
    totalSemesters: 8,
  },
  {
    deptCode: "CIT",
    name: "Bachelor of Information Technology",
    code: "BIT",
    level: "bachelor",
    durationYears: 4,
    totalSemesters: 8,
  },

  {
    deptCode: "SS",
    name: "Certificate in Public Administration",
    code: "CERTPA",
    level: "certificate",
    durationYears: 1,
    totalSemesters: 2,
  },
  {
    deptCode: "SS",
    name: "Diploma in Public Administration",
    code: "DPA",
    level: "diploma",
    durationYears: 2,
    totalSemesters: 4,
  },
  {
    deptCode: "SS",
    name: "Diploma in Social Work and Social Administration",
    code: "DSWSA",
    level: "diploma",
    durationYears: 2,
    totalSemesters: 4,
  },
  {
    deptCode: "SS",
    name: "Bachelor of Public Administration",
    code: "BPA",
    level: "bachelor",
    durationYears: 3,
    totalSemesters: 6,
  },
  {
    deptCode: "SS",
    name: "Bachelor of Social Works and Social Administration",
    code: "BSWSA",
    level: "bachelor",
    durationYears: 3,
    totalSemesters: 6,
  },

  {
    deptCode: "LS",
    name: "Certificate in Laws",
    code: "CERTLAW",
    level: "certificate",
    durationYears: 1,
    totalSemesters: 2,
  },
  {
    deptCode: "LS",
    name: "Diploma in Laws",
    code: "DLAW",
    level: "diploma",
    durationYears: 2,
    totalSemesters: 4,
  },
  {
    deptCode: "LS",
    name: "Bachelor of Laws",
    code: "LLB",
    level: "bachelor",
    durationYears: 4,
    totalSemesters: 8,
  },

  {
    deptCode: "AWE",
    name: "Bachelor of Arts with Education (English, Kiswahili, Geography)",
    code: "BAED",
    level: "bachelor",
    durationYears: 3,
    totalSemesters: 6,
  },
  {
    deptCode: "SWE",
    name: "Bachelor of Science with Education (Chemistry, Biology, Mathematics)",
    code: "BSCED",
    level: "bachelor",
    durationYears: 3,
    totalSemesters: 6,
  },

  {
    deptCode: "CM",
    name: "Basic Technician Certificate in Clinical Medicine (NTA Level 4)",
    code: "BTCCM4",
    level: "certificate",
    durationYears: 1,
    totalSemesters: 2,
  },
  {
    deptCode: "CM",
    name: "Technician Certificate in Clinical Medicine (NTA Level 5)",
    code: "TCCM5",
    level: "certificate",
    durationYears: 1,
    totalSemesters: 2,
  },
  {
    deptCode: "CM",
    name: "Ordinary Diploma in Clinical Medicine",
    code: "ODCM",
    level: "diploma",
    durationYears: 2,
    totalSemesters: 4,
  },

  {
    deptCode: "PS",
    name: "Basic Technician Certificate in Pharmaceutical Sciences (NTA Level 4)",
    code: "BTCPS4",
    level: "certificate",
    durationYears: 1,
    totalSemesters: 2,
  },
  {
    deptCode: "PS",
    name: "Technician Certificate in Pharmaceutical Sciences (NTA Level 5)",
    code: "TCPS5",
    level: "certificate",
    durationYears: 1,
    totalSemesters: 2,
  },
  {
    deptCode: "PS",
    name: "Ordinary Diploma in Pharmaceutical Sciences",
    code: "ODPS",
    level: "diploma",
    durationYears: 2,
    totalSemesters: 4,
  },

  {
    deptCode: "ML",
    name: "Basic Technician Certificate in Medical Laboratory Sciences (NTA Level 4)",
    code: "BTCMLS4",
    level: "certificate",
    durationYears: 1,
    totalSemesters: 2,
  },
  {
    deptCode: "ML",
    name: "Technician Certificate in Medical Laboratory Sciences (NTA Level 5)",
    code: "TCMLS5",
    level: "certificate",
    durationYears: 1,
    totalSemesters: 2,
  },
  {
    deptCode: "ML",
    name: "Ordinary Diploma in Medical Laboratory Sciences",
    code: "ODMLS",
    level: "diploma",
    durationYears: 2,
    totalSemesters: 4,
  },

  {
    deptCode: "PHAR",
    name: "Bachelor of Pharmacy",
    code: "BPHARM",
    level: "bachelor",
    durationYears: 4,
    totalSemesters: 8,
  },
  {
    deptCode: "MLS",
    name: "Bachelor of Medical Laboratory Sciences",
    code: "BMLS",
    level: "bachelor",
    durationYears: 4,
    totalSemesters: 8,
  },
  {
    deptCode: "CS",
    name: "Bachelor of Medicine and Bachelor of Surgery",
    code: "MBBS",
    level: "bachelor",
    durationYears: 5,
    totalSemesters: 10,
  },
];

async function seedPrograms() {
  await mongoose.connect(process.env.MONGODB_URI as string);

  for (const p of PROGRAMS) {
    const department = await Department.findOne({ code: p.deptCode });
    if (!department) {
      console.warn("Department not found, skipping:", p.deptCode, p.name);
      continue;
    }

    const existing = await Program.findOne({
      code: p.code,
      department: department._id,
    });
    if (existing) {
      console.log("Program already exists:", p.name);
      continue;
    }

    await Program.create({
      name: p.name,
      code: p.code,
      level: p.level,
      department: department._id,
      durationYears: p.durationYears,
      totalSemesters: p.totalSemesters,
    });
    console.log("Program created:", p.name);
  }

  await mongoose.disconnect();
  console.log("Done.");
}

seedPrograms().catch((err) => {
  console.error(err);
  process.exit(1);
});
