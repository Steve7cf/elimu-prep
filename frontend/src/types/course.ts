export type ProgramLevel =
  | "certificate"
  | "diploma"
  | "bachelor"
  | "master"
  | "phd";

export interface Course {
  id: string;
  name: string;
  code: string;
  program: string;
  yearOfStudy: number;
  semester: number;
  creditHours: number;
  instructors: string[];
  createdAt: string;
}

export interface CreateCoursePayload {
  name: string;
  code: string;
  program: string;
  yearOfStudy: number;
  semester: number;
  creditHours: number;
}

export type PaperExamType = "midterm" | "final" | "quiz" | "assignment";
export type PaperStatus = "pending" | "processing" | "completed" | "failed";

export interface PastPaper {
  id: string;
  course: string;
  year: number;
  semester: number;
  examType: PaperExamType;
  section?: string;
  uploadedBy: string;
  cloudinaryUrl: string;
  processingStatus: PaperStatus;
  processingError?: string;
  createdAt: string;
}

export interface RawCourse {
  _id: string;
  name: string;
  code: string;
  program: string;
  yearOfStudy: number;
  semester: number;
  creditHours: number;
  instructors: string[];
  createdAt: string;
}

export interface RawPastPaper {
  _id: string;
  course: string;
  year: number;
  semester: number;
  examType: PaperExamType;
  section?: string;
  uploadedBy: string;
  cloudinaryUrl: string;
  processingStatus: PaperStatus;
  processingError?: string;
  createdAt: string;
}

export function mapCourse(raw: RawCourse): Course {
  return {
    id: raw._id,
    name: raw.name,
    code: raw.code,
    program: raw.program,
    yearOfStudy: raw.yearOfStudy,
    semester: raw.semester,
    creditHours: raw.creditHours,
    instructors: raw.instructors,
    createdAt: raw.createdAt,
  };
}

export function mapPaper(raw: RawPastPaper): PastPaper {
  return {
    id: raw._id,
    course: raw.course,
    year: raw.year,
    semester: raw.semester,
    examType: raw.examType,
    section: raw.section,
    uploadedBy: raw.uploadedBy,
    cloudinaryUrl: raw.cloudinaryUrl,
    processingStatus: raw.processingStatus,
    processingError: raw.processingError,
    createdAt: raw.createdAt,
  };
}
