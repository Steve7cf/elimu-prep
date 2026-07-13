import { api } from "./axios";
import type {
  Course,
  CreateCoursePayload,
  PastPaper,
  RawCourse,
  RawPastPaper,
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
  year: number,
  file: File,
): Promise<PastPaper> {
  const formData = new FormData();
  formData.append("year", String(year));
  formData.append("file", file);

  const { data } = await api.post<{ paper: RawPastPaper }>(
    `/courses/${courseId}/papers`,
    formData,
    {
      headers: { "Content-Type": "multipart/form-data" },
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
