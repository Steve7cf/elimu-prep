import { Router } from "express";
import * as departmentController from "../controllers/department.controller.js";
import { protect, restrictTo } from "../middleware/auth.middleware.js";
import { validate } from "../middleware/validate.middleware.js";
import {
  createDepartmentSchema,
  updateDepartmentSchema,
} from "../validators/department.validator.js";

const router = Router();

router.get("/", departmentController.listDepartments);
router.get("/:id", departmentController.getDepartment);

router.use(protect, restrictTo("admin"));
router.post(
  "/",
  validate(createDepartmentSchema),
  departmentController.createDepartment,
);
router.patch(
  "/:id",
  validate(updateDepartmentSchema),
  departmentController.updateDepartment,
);
router.delete("/:id", departmentController.deleteDepartment);

export default router;
