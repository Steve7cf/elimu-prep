import { Router } from "express";
import * as facultyController from "../controllers/faculty.controller.js";
import { protect, restrictTo } from "../middleware/auth.middleware.js";
import { validate } from "../middleware/validate.middleware.js";
import {
  createFacultySchema,
  updateFacultySchema,
} from "../validators/faculty.validator.js";

const router = Router();

router.get("/", facultyController.listFaculties);
router.get("/:id", facultyController.getFaculty);

router.use(protect, restrictTo("admin"));
router.post(
  "/",
  validate(createFacultySchema),
  facultyController.createFaculty,
);
router.patch(
  "/:id",
  validate(updateFacultySchema),
  facultyController.updateFaculty,
);
router.delete("/:id", facultyController.deleteFaculty);

export default router;
