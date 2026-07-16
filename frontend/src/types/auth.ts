export type UserRole = "student" | "instructor" | "admin";

export interface User {
  id: string;
  name: string;
  email: string;
  institution: string;
  department?: string;
  program?: string;
  currentYear?: number;
  currentSemester?: number;
  role: UserRole;
}

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
  institution: string;
  department?: string;
  program?: string;
  currentYear?: number;
  currentSemester?: number;
  role: UserRole;
}

export interface AuthResponse {
  user: User;
  accessToken: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}
