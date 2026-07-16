import { User } from "../models/User.model.js";
import { Institution } from "../models/Institution.model.js";
import { Program } from "../models/Program.model.js";
import { Enrollment } from "../models/Enrollment.js";
import { AppError } from "../utils/AppError.js";
import {
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
} from "../utils/jwt.js";
import type {
  RegisterInput,
  LoginInput,
} from "../validators/auth.validator.js";

export const registerUser = async (input: RegisterInput) => {
  const existing = await User.findOne({ email: input.email });
  if (existing) {
    throw new AppError("Email already registered", 409);
  }

  const institution = await Institution.findById(input.institution);
  if (!institution || !institution.isActive) {
    throw new AppError("Invalid institution", 400);
  }

  const role = input.role ?? "student";

  if (role === "student" && !input.program) {
    throw new AppError("Program is required for student registration", 400);
  }

  if (role === "instructor" && !input.department) {
    throw new AppError(
      "Department is required for instructor registration",
      400,
    );
  }

  if (input.program) {
    const program = await Program.findById(input.program);
    if (!program || !program.isActive) {
      throw new AppError("Invalid program", 400);
    }
  }

  const user = await User.create({
    name: input.name,
    email: input.email,
    password: input.password,
    institution: input.institution,
    role,
    ...(input.department ? { department: input.department } : {}),
  });

  if (role === "student") {
    await Enrollment.create({
      student: user.id,
      program: input.program,
      year: input.currentYear ?? 1,
      semester: input.currentSemester ?? 1,
    });
  }

  const accessToken = signAccessToken({ id: user.id, role: user.role });
  const refreshToken = signRefreshToken({
    id: user.id,
    tokenVersion: user.refreshTokenVersion,
  });

  return { user, accessToken, refreshToken };
};

export const loginUser = async (input: LoginInput) => {
  const user = await User.findOne({ email: input.email }).select("+password");

  if (!user || !(await user.comparePassword(input.password))) {
    throw new AppError("Invalid email or password", 401);
  }

  if (!user.isActive) {
    throw new AppError("Account is deactivated", 403);
  }

  user.lastLoginAt = new Date();
  await user.save({ validateBeforeSave: false });

  const accessToken = signAccessToken({ id: user.id, role: user.role });
  const refreshToken = signRefreshToken({
    id: user.id,
    tokenVersion: user.refreshTokenVersion,
  });

  return { user, accessToken, refreshToken };
};

export const refreshUserToken = async (token: string) => {
  let decoded;
  try {
    decoded = verifyRefreshToken(token);
  } catch {
    throw new AppError("Invalid or expired refresh token", 401);
  }

  const user = await User.findById(decoded.id).select(
    "_id role isActive refreshTokenVersion",
  );

  if (!user || !user.isActive) {
    throw new AppError("User no longer exists or is deactivated", 401);
  }

  if (user.refreshTokenVersion !== decoded.tokenVersion) {
    throw new AppError("Refresh token has been revoked", 401);
  }

  const accessToken = signAccessToken({ id: user.id, role: user.role });
  const refreshToken = signRefreshToken({
    id: user.id,
    tokenVersion: user.refreshTokenVersion,
  });

  return { accessToken, refreshToken };
};

export const revokeUserSessions = async (userId: string) => {
  await User.findByIdAndUpdate(userId, { $inc: { refreshTokenVersion: 1 } });
};
