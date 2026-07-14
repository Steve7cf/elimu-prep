import { api } from "./axios";
import type {
  Course,
  CreateCoursePayload,
  PastPaper,
  RawCourse,
  RawPastPaper,
  PaperExamType,
} from "../types/course";
import { mapCourse, mapPaper } from "../types/course";

export async function listCourses(
  program: string,
  filters?: { yearOfStudy?: number; semester?: number },
): Promise<Course[]> {
  const { data } = await api.get<{ courses: RawCourse[] }>("/courses", {
    params: { program, ...filters },
  });
  return data.courses.map(mapCourse);
}

export async function getCourse(courseId: string): Promise<Course> {
  const { data } = await api.get<{ course: RawCourse }>(`/courses/${courseId}`);
  return mapCourse(data.course);
}

export async function createCourse(
  payload: CreateCoursePayload,
): Promise<Course> {
  const { data } = await api.post<{ course: RawCourse }>("/courses", payload);
  return mapCourse(data.course);
}
export async function listMyCourses(filters?: {
  yearOfStudy?: number;
  semester?: number;
}): Promise<Course[]> {
  const { data } = await api.get<{ courses: RawCourse[] }>(
    "/instructors/me/courses",
    { params: { year: filters?.yearOfStudy, semester: filters?.semester } },
  );
  return data.courses.map(mapCourse);
}

export async function assignInstructor(
  courseId: string,
  payload: { instructor: string; year: number; semester: number },
): Promise<void> {
  await api.post(`/courses/${courseId}/assignments`, payload);
}

export async function listAssignments(courseId: string) {
  const { data } = await api.get(`/courses/${courseId}/assignments`);
  return data.assignments;
}

export async function listPapers(courseId: string): Promise<PastPaper[]> {
  const { data } = await api.get<{ papers: RawPastPaper[] }>(
    `/courses/${courseId}/papers`,
  );
  return data.papers.map(mapPaper);
}

export async function getPaper(
  courseId: string,
  paperId: string,
): Promise<PastPaper> {
  const { data } = await api.get<{ paper: RawPastPaper }>(
    `/courses/${courseId}/papers/${paperId}`,
  );
  return mapPaper(data.paper);
}

export async function uploadPaper(
  courseId: string,
  payload: {
    year: number;
    semester: number;
    examType: PaperExamType;
    section?: string;
    file: File;
  },
  onProgress?: (percent: number) => void,
): Promise<PastPaper> {
  const formData = new FormData();
  formData.append("year", String(payload.year));
  formData.append("semester", String(payload.semester));
  formData.append("examType", payload.examType);
  if (payload.section) formData.append("section", payload.section);
  formData.append("file", payload.file);

  const { data } = await api.post<{ paper: RawPastPaper }>(
    `/courses/${courseId}/papers`,
    formData,
    {
      headers: { "Content-Type": "multipart/form-data" },
      onUploadProgress: (event) => {
        if (onProgress && event.total) {
          onProgress(Math.round((event.loaded / event.total) * 100));
        }
      },
    },
  );
  return mapPaper(data.paper);
}

export async function generateQuestions(courseId: string, paperId: string) {
  const { data } = await api.post(
    `/courses/${courseId}/papers/${paperId}/generate`,
  );
  return data;
}
export async function updatePaper(
  courseId: string,
  paperId: string,
  updates: { title?: string },
): Promise<PastPaper> {
  const { data } = await api.patch<{ paper: RawPastPaper }>(
    `/courses/${courseId}/papers/${paperId}`,
    updates,
  );
  return mapPaper(data.paper);
}

export async function deletePaper(
  courseId: string,
  paperId: string,
): Promise<void> {
  await api.delete(`/courses/${courseId}/papers/${paperId}`);
}

export async function listAllMyPapers(
  courseIds: string[],
): Promise<PastPaper[]> {
  const results = await Promise.all(courseIds.map((id) => listPapers(id)));
  return results.flat();
}
