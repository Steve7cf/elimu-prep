export type InstitutionOwnership = "private" | "public";
export type InstitutionStatus = "chartered" | "provisional";

export interface Institution {
  id: string;
  name: string;
  shortName: string;
  country: string;
  region: string;
  ownership: InstitutionOwnership;
  status: InstitutionStatus;
  website: string;
  isActive: boolean;
}

export interface RawInstitution {
  _id: string;
  name: string;
  shortName: string;
  country: string;
  region: string;
  ownership: InstitutionOwnership;
  status: InstitutionStatus;
  website: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  __v: number;
}

export function mapInstitution(raw: RawInstitution): Institution {
  return {
    id: raw._id,
    name: raw.name,
    shortName: raw.shortName,
    country: raw.country,
    region: raw.region,
    ownership: raw.ownership,
    status: raw.status,
    website: raw.website,
    isActive: raw.isActive,
  };
}

export interface Faculty {
  id: string;
  name: string;
  code: string;
  institution: string;
}

export interface RawFaculty {
  _id: string;
  name: string;
  code: string;
  institution: string;
}

export function mapFaculty(raw: RawFaculty): Faculty {
  return {
    id: raw._id,
    name: raw.name,
    code: raw.code,
    institution: raw.institution,
  };
}

export interface Department {
  id: string;
  name: string;
  code: string;
  faculty: string;
}

export interface RawDepartment {
  _id: string;
  name: string;
  code: string;
  faculty: string;
}

export function mapDepartment(raw: RawDepartment): Department {
  return { id: raw._id, name: raw.name, code: raw.code, faculty: raw.faculty };
}

export type ProgramLevel =
  | "certificate"
  | "diploma"
  | "bachelor"
  | "master"
  | "phd";

export interface Program {
  id: string;
  name: string;
  code: string;
  level: ProgramLevel;
  department: string;
  durationYears: number;
}

export interface RawProgram {
  _id: string;
  name: string;
  code: string;
  level: ProgramLevel;
  department: string;
  durationYears: number;
}

export function mapProgram(raw: RawProgram): Program {
  return {
    id: raw._id,
    name: raw.name,
    code: raw.code,
    level: raw.level,
    department: raw.department,
    durationYears: raw.durationYears,
  };
}
