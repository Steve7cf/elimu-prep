export interface Program {
  id: string;
  // ...other program fields
}

export interface RawProgram {
  _id: string;
  name: string;
  // ...other raw program fields from the API
}

export interface Enrollment {
  id: string;
  program: string | Program;
  year: number;
  semester: number;
}

export interface RawEnrollment {
  _id: string;
  program: string | RawProgram;
  year: number;
  semester: number;
}

export function mapEnrollment(raw: RawEnrollment): Enrollment {
  return {
    id: raw._id,
    program:
      typeof raw.program === "string"
        ? raw.program
        : { id: raw.program._id, ...raw.program },
    year: raw.year,
    semester: raw.semester,
  };
}
