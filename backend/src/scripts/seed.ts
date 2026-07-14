import "dotenv/config";
import mongoose from "mongoose";
import { Institution } from "../models/Institution.model.js";

const institutions = [
  // Public universities
  {
    name: "University of Dar es Salaam",
    shortName: "UDSM",
    region: "Dar es Salaam",
    ownership: "public",
    status: "chartered",
  },
  {
    name: "Sokoine University of Agriculture",
    shortName: "SUA",
    region: "Morogoro",
    ownership: "public",
    status: "chartered",
  },
  {
    name: "Open University of Tanzania",
    shortName: "OUT",
    region: "Dar es Salaam",
    ownership: "public",
    status: "chartered",
  },
  {
    name: "State University of Zanzibar",
    shortName: "SUZA",
    region: "Zanzibar",
    ownership: "public",
    status: "chartered",
  },
  {
    name: "Mzumbe University",
    shortName: "MU",
    region: "Morogoro",
    ownership: "public",
    status: "chartered",
  },
  {
    name: "Nelson Mandela African Institution of Science and Technology",
    shortName: "NM-AIST",
    region: "Arusha",
    ownership: "public",
    status: "chartered",
  },
  {
    name: "Muhimbili University of Health and Allied Sciences",
    shortName: "MUHAS",
    region: "Dar es Salaam",
    ownership: "public",
    status: "chartered",
  },
  {
    name: "Ardhi University",
    shortName: "ARU",
    region: "Dar es Salaam",
    ownership: "public",
    status: "chartered",
  },
  {
    name: "University of Dodoma",
    shortName: "UDOM",
    region: "Dodoma",
    ownership: "public",
    status: "chartered",
  },
  {
    name: "Mbeya University of Science and Technology",
    shortName: "MUST",
    region: "Mbeya",
    ownership: "public",
    status: "chartered",
  },
  {
    name: "Moshi Cooperative University",
    shortName: "MoCU",
    region: "Moshi",
    ownership: "public",
    status: "chartered",
  },
  {
    name: "Mwalimu Nyerere University of Agriculture and Technology",
    shortName: "MNUAT",
    region: "Musoma",
    ownership: "public",
    status: "chartered",
  },

  // Private universities
  {
    name: "Kairuki University",
    shortName: "KU",
    region: "Dar es Salaam",
    ownership: "private",
    status: "chartered",
  },
  {
    name: "Abdulrahman Al-Sumait University",
    shortName: "SUMAIT",
    region: "Zanzibar",
    ownership: "private",
    status: "chartered",
  },
  {
    name: "St. Augustine University of Tanzania",
    shortName: "SAUT",
    region: "Mwanza",
    ownership: "private",
    status: "chartered",
  },
  {
    name: "Zanzibar University",
    shortName: "ZU",
    region: "Zanzibar",
    ownership: "private",
    status: "chartered",
  },
  {
    name: "Tumaini University Makumira",
    shortName: "TUMA",
    region: "Arusha",
    ownership: "private",
    status: "chartered",
  },
  {
    name: "Aga Khan University",
    shortName: "AKU",
    region: "Dar es Salaam",
    ownership: "private",
    status: "chartered",
  },
  {
    name: "Catholic University of Health and Allied Sciences",
    shortName: "CUHAS",
    region: "Mwanza",
    ownership: "private",
    status: "chartered",
  },
  {
    name: "University of Arusha",
    shortName: "UoA",
    region: "Arusha",
    ownership: "private",
    status: "chartered",
  },
  {
    name: "St. Joseph University in Tanzania",
    shortName: "SJUIT",
    region: "Dar es Salaam",
    ownership: "private",
    status: "chartered",
  },
  {
    name: "Teofilo Kisanji University",
    shortName: "TEKU",
    region: "Mbeya",
    ownership: "private",
    status: "chartered",
  },
  {
    name: "Mwenge Catholic University",
    shortName: "MWECAU",
    region: "Moshi",
    ownership: "private",
    status: "chartered",
  },
  {
    name: "Muslim University of Morogoro",
    shortName: "MUM",
    region: "Morogoro",
    ownership: "private",
    status: "chartered",
  },
  {
    name: "University of Iringa",
    shortName: "UoI",
    region: "Iringa",
    ownership: "private",
    status: "chartered",
  },
  {
    name: "St. John's University of Tanzania",
    shortName: "SJUT",
    region: "Dodoma",
    ownership: "private",
    status: "chartered",
  },
  {
    name: "Kampala International University in Tanzania",
    shortName: "KIUT",
    region: "Dar es Salaam",
    ownership: "private",
    status: "chartered",
  },
  {
    name: "United African University of Tanzania",
    shortName: "UAUT",
    region: "Dar es Salaam",
    ownership: "private",
    status: "chartered",
  },
  {
    name: "Ruaha Catholic University",
    shortName: "RUCU",
    region: "Iringa",
    ownership: "private",
    status: "chartered",
  },
  {
    name: "Mwanza University",
    shortName: "MzU",
    region: "Mwanza",
    ownership: "private",
    status: "provisional",
  },
  {
    name: "Catholic University of Mbeya",
    shortName: "CUoM",
    region: "Mbeya",
    ownership: "private",
    status: "chartered",
  },
  {
    name: "Dar es Salaam Tumaini University",
    shortName: "DarTU",
    region: "Dar es Salaam",
    ownership: "private",
    status: "chartered",
  },
  {
    name: "Rabininsia University",
    shortName: "RU",
    region: "Dar es Salaam",
    ownership: "private",
    status: "provisional",
  },
  {
    name: "University of Medical Sciences and Technology",
    shortName: "UMST",
    region: "Dar es Salaam",
    ownership: "private",
    status: "provisional",
  },
  {
    name: "Hikmah University of East Africa",
    shortName: "HUEA",
    region: "Dar es Salaam",
    ownership: "private",
    status: "provisional",
  },
  {
    name: "KCMC University",
    shortName: "KCMC",
    region: "Moshi",
    ownership: "private",
    status: "chartered",
  },

  // Public university colleges
  {
    name: "Dar es Salaam University College of Education",
    shortName: "DUCE",
    region: "Dar es Salaam",
    ownership: "public",
    status: "chartered",
  },
  {
    name: "Mkwawa University College of Education",
    shortName: "MUCE",
    region: "Iringa",
    ownership: "public",
    status: "chartered",
  },
  {
    name: "Mzumbe University – Dar es Salaam Campus College",
    shortName: "MU-DSM",
    region: "Dar es Salaam",
    ownership: "public",
    status: "chartered",
  },
  {
    name: "Mzumbe University – Mbeya Campus College",
    shortName: "MU-Mbeya",
    region: "Mbeya",
    ownership: "public",
    status: "chartered",
  },
  {
    name: "Mbeya College of Health and Allied Sciences",
    shortName: "MCHAS",
    region: "Mbeya",
    ownership: "public",
    status: "chartered",
  },
  {
    name: "Mbeya University of Science and Technology – Rukwa Campus College",
    shortName: "MUST-RC",
    region: "Rukwa",
    ownership: "public",
    status: "chartered",
  },
  {
    name: "Sokoine University of Agriculture – Mizengo Pinda Campus College",
    shortName: "SUA-MPC",
    region: "Katavi",
    ownership: "public",
    status: "chartered",
  },
  {
    name: "Mbeya University of Science and Technology – Mtwara Campus College of Technical Education",
    shortName: "MUST-MCCTE",
    region: "Mtwara",
    ownership: "public",
    status: "chartered",
  },

  // Private university colleges
  {
    name: "Stefano Moshi Memorial University College",
    shortName: "SMMUCo",
    region: "Moshi",
    ownership: "private",
    status: "chartered",
  },
  {
    name: "Archbishop Mihayo University College of Tabora",
    shortName: "AMUCTA",
    region: "Tabora",
    ownership: "private",
    status: "chartered",
  },
  {
    name: "Jordan University College",
    shortName: "JUCo",
    region: "Morogoro",
    ownership: "private",
    status: "chartered",
  },
  {
    name: "St. Francis University College of Health and Allied Sciences",
    shortName: "SFUCHAS",
    region: "Morogoro",
    ownership: "private",
    status: "chartered",
  },
  {
    name: "Stella Maris Mtwara University College",
    shortName: "STeMMUCo",
    region: "Mtwara",
    ownership: "private",
    status: "chartered",
  },
  {
    name: "Marian University College",
    shortName: "MARUCo",
    region: "Bagamoyo",
    ownership: "private",
    status: "chartered",
  },
  {
    name: "St. Joseph University College of Health and Allied Sciences",
    shortName: "SJCHAS",
    region: "Dar es Salaam",
    ownership: "private",
    status: "chartered",
  },
  {
    name: "Mwenge Catholic University, Hedaru Campus College",
    shortName: "MWECAU-HCC",
    region: "Kilimanjaro",
    ownership: "private",
    status: "chartered",
  },
];

async function seed() {
  await mongoose.connect(process.env.MONGODB_URI!);

  for (const inst of institutions) {
    await Institution.findOneAndUpdate(
      { shortName: inst.shortName },
      {
        ...inst,
        country: "Tanzania",
        website: "",
        isActive: true,
      },
      { upsert: true, new: true },
    );
  }

  console.log(`Seeded ${institutions.length} institutions.`);
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
