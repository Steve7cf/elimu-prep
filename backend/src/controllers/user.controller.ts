import type { Request, Response } from "express";
import { catchAsync } from "../utils/catchAsync.js";
import * as userService from "../services/user.service.js";

export const setMyDepartment = catchAsync(
  async (req: Request, res: Response) => {
    const user = await userService.setInstructorDepartment(
      req.user!.id,
      req.body.department,
    );
    res.status(200).json({ user });
  },
);
