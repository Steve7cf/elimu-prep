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
