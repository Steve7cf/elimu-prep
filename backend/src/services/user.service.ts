import { User } from "../models/User.model.js";
import { AppError } from "../utils/AppError.js";

export const setInstructorDepartment = async (
  userId: string,
  departmentId: string,
) => {
  const user = await User.findById(userId);
  if (!user) throw new AppError("User not found", 404);
  if (user.department) {
    throw new AppError(
      "Department already set — contact an admin to change it",
      400,
    );
  }
  user.department = departmentId as any;
  await user.save();
  return user;
};
