import { api } from "./axios";
import type { User } from "../types/auth";

export async function setMyDepartment(departmentId: string): Promise<User> {
  const { data } = await api.patch<{ user: User }>("/users/me/department", {
    department: departmentId,
  });
  return data.user;
}
