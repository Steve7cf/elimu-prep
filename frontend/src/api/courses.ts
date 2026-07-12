import { api } from "./axios";
import type { Course, CreateCoursePayload, PastPaper } from "../types/course";

export async function listCourses() {
  const { data } = await api.get<Course[]>("/courses");
  return data;
}

export async function getCourse(courseId: string) {
  const { data } = await api.get<Course>(`/courses/${courseId}`);
  return data;
}

export async function createCourse(payload: CreateCoursePayload) {
  const { data } = await api.post<Course>("/courses", payload);
  return data;
}

export async function listPapers(courseId: string) {
  const { data } = await api.get<PastPaper[]>(`/courses/${courseId}/papers`);
  return data;
}

export async function getPaper(courseId: string, paperId: string) {
  const { data } = await api.get<PastPaper>(
    `/courses/${courseId}/papers/${paperId}`,
  );
  return data;
}

export async function uploadPaper(courseId: string, year: number, file: File) {
  const formData = new FormData();
  formData.append("year", String(year));
  formData.append("file", file);

  const { data } = await api.post<PastPaper>(
    `/courses/${courseId}/papers`,
    formData,
    {
      headers: { "Content-Type": "multipart/form-data" },
    },
  );
  return data;
}

export async function generateQuestions(courseId: string, paperId: string) {
  const { data } = await api.post(
    `/courses/${courseId}/papers/${paperId}/generate`,
  );
  return data;
}
