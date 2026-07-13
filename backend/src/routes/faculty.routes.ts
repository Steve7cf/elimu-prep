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

router.use(protect);
router.post(
  "/",
  restrictTo("instructor", "admin"),
  validate(createFacultySchema),
  facultyController.createFaculty,
);
router.patch(
  "/:id",
  restrictTo("admin"),
  validate(updateFacultySchema),
  facultyController.updateFaculty,
);
router.delete("/:id", restrictTo("admin"), facultyController.deleteFaculty);

export default router;
