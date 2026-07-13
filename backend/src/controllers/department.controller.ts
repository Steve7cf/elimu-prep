import type { Request, Response } from "express";
import { catchAsync } from "../utils/catchAsync.js";
import { AppError } from "../utils/AppError.js";
import * as departmentService from "../services/department.service.js";

export const createDepartment = catchAsync(
  async (req: Request, res: Response) => {
    const department = await departmentService.createDepartment(req.body);
    res.status(201).json({ department });
  },
);

export const listDepartments = catchAsync(
  async (req: Request, res: Response) => {
    const facultyId =
      typeof req.query.faculty === "string" ? req.query.faculty : undefined;

    if (!facultyId) {
      throw new AppError("faculty query param is required", 400);
    }

    const departments = await departmentService.listDepartments(facultyId);
    res.status(200).json({ departments });
  },
);

export const getDepartment = catchAsync(
  async (req: Request<{ id: string }>, res: Response) => {
    const department = await departmentService.getDepartmentById(req.params.id);
    res.status(200).json({ department });
  },
);

export const updateDepartment = catchAsync(
  async (req: Request<{ id: string }>, res: Response) => {
    const department = await departmentService.updateDepartment(
      req.params.id,
      req.body,
    );
    res.status(200).json({ department });
  },
);

export const deleteDepartment = catchAsync(
  async (req: Request<{ id: string }>, res: Response) => {
    await departmentService.deleteDepartment(req.params.id);
    res.status(204).send();
  },
);
