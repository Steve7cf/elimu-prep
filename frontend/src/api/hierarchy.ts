import { api } from "./axios";
import type {
  Institution,
  Faculty,
  Department,
  Program,
  ProgramLevel,
  RawInstitution,
  RawFaculty,
  RawDepartment,
  RawProgram,
} from "../types/hierarchy";
import {
  mapInstitution,
  mapFaculty,
  mapDepartment,
  mapProgram,
} from "../types/hierarchy";

type ProgramLevelFilter = ProgramLevel | undefined;

export async function listInstitutions(): Promise<Institution[]> {
  const { data } = await api.get<{ institutions: RawInstitution[] }>(
    "/institutions",
  );
  return data.institutions.map(mapInstitution);
}

export async function listFaculties(institutionId: string): Promise<Faculty[]> {
  const { data } = await api.get<{ faculties: RawFaculty[] }>("/faculties", {
    params: { institution: institutionId },
  });
  return data.faculties.map(mapFaculty);
}

export async function listDepartments(
  facultyId: string,
): Promise<Department[]> {
  const { data } = await api.get<{ departments: RawDepartment[] }>(
    "/departments",
    { params: { faculty: facultyId } },
  );
  return data.departments.map(mapDepartment);
}

export async function listPrograms(
  departmentId: string,
  level?: ProgramLevelFilter,
): Promise<Program[]> {
  const { data } = await api.get<{ programs: RawProgram[] }>("/programs", {
    params: { department: departmentId, level },
  });
  return data.programs.map(mapProgram);
}

export async function getDepartment(
  departmentId: string,
): Promise<Omit<Department, "faculty"> & { faculty: Faculty }> {
  const { data } = await api.get<{
    department: RawDepartment & { faculty: RawFaculty };
  }>(`/departments/${departmentId}`);
  return {
    ...mapDepartment(data.department),
    faculty: mapFaculty(data.department.faculty),
  };
}

export async function getProgram(
  programId: string,
): Promise<
  Omit<Program, "department"> & {
    department: Omit<Department, "faculty"> & { faculty: Faculty };
  }
> {
  const { data } = await api.get<{
    program: RawProgram & {
      department: RawDepartment & { faculty: RawFaculty };
    };
  }>(`/programs/${programId}`);
  return {
    ...mapProgram(data.program),
    department: {
      ...mapDepartment(data.program.department),
      faculty: mapFaculty(data.program.department.faculty),
    },
  };
}

export async function getInstitutionName(
  institutionId: string,
): Promise<string> {
  const institutions = await listInstitutions();
  return (
    institutions.find((i) => i.id === institutionId)?.shortName ?? "Unknown"
  );
}

export async function createFaculty(payload: {
  name: string;
  code: string;
  institution: string;
}): Promise<Faculty> {
  const { data } = await api.post<{ faculty: RawFaculty }>(
    "/faculties",
    payload,
  );
  return mapFaculty(data.faculty);
}

export async function createDepartment(payload: {
  name: string;
  code: string;
  faculty: string;
}): Promise<Department> {
  const { data } = await api.post<{ department: RawDepartment }>(
    "/departments",
    payload,
  );
  return mapDepartment(data.department);
}

export async function createProgram(payload: {
  name: string;
  code: string;
  level: ProgramLevel;
  department: string;
  durationYears: number;
}): Promise<Program> {
  const { data } = await api.post<{ program: RawProgram }>(
    "/programs",
    payload,
  );
  return mapProgram(data.program);
}

export async function hasAnyFaculties(institutionId: string): Promise<boolean> {
  const faculties = await listFaculties(institutionId);
  return faculties.length > 0;
}
