import { api } from "./axios";
import type { Enrollment, RawEnrollment } from "../types/enrollment";
import { mapEnrollment } from "../types/enrollment";

export async function getMyEnrollment(): Promise<Enrollment | null> {
  const { data } = await api.get<{ enrollment: RawEnrollment | null }>(
    "/students/me/enrollment",
  );
  return data.enrollment ? mapEnrollment(data.enrollment) : null;
}

export async function createMyEnrollment(payload: {
  program: string;
  year: number;
  semester: number;
}): Promise<Enrollment> {
  const { data } = await api.post<{ enrollment: RawEnrollment }>(
    "/students/me/enrollment",
    payload,
  );
  return mapEnrollment(data.enrollment);
}
