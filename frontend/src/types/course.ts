export interface Course {
  id: string;
  name: string;
  code: string;
  institution: string;
  instructors: string[];
  createdAt: string;
}

export interface CreateCoursePayload {
  name: string;
  code: string;
  institution: string;
}

export type PaperStatus = "pending" | "processing" | "ready" | "failed";

export interface PastPaper {
  id: string;
  course: string;
  year: number;
  uploadedBy: string;
  cloudinaryUrl: string;
  processingStatus: PaperStatus;
  createdAt: string;
}

export interface RawCourse {
  _id: string;
  name: string;
  code: string;
  institution: string;
  instructors: string[];
  createdAt: string;
}

export interface RawPastPaper {
  _id: string;
  course: string;
  year: number;
  uploadedBy: string;
  cloudinaryUrl: string;
  processingStatus: PaperStatus;
  createdAt: string;
}

export function mapCourse(raw: RawCourse): Course {
  return {
    id: raw._id,
    name: raw.name,
    code: raw.code,
    institution: raw.institution,
    instructors: raw.instructors,
    createdAt: raw.createdAt,
  };
}

export function mapPaper(raw: RawPastPaper): PastPaper {
  return {
    id: raw._id,
    course: raw.course,
    year: raw.year,
    uploadedBy: raw.uploadedBy,
    cloudinaryUrl: raw.cloudinaryUrl,
    processingStatus: raw.processingStatus,
    createdAt: raw.createdAt,
  };
}
