import { Router } from "express";
import * as courseController from "../controllers/course.controller.js";
import { protect, restrictTo } from "../middleware/auth.middleware.js";
import { validate } from "../middleware/validate.middleware.js";
import {
  createCourseSchema,
  updateCourseSchema,
} from "../validators/course.validator.js";
import questionRoutes from "./question.routes.js";
import pastPaperRoutes from "./pastPaper.routes.js";

const router = Router();

router.use(protect);
router.get("/", courseController.listCourses);
router.use("/:courseId/papers", pastPaperRoutes);
router.get("/:id", courseController.getCourse);
router.post(
  "/",
  restrictTo("instructor", "admin"),
  validate(createCourseSchema),
  courseController.createCourse,
);
router.patch(
  "/:id",
  restrictTo("instructor", "admin"),
  validate(updateCourseSchema),
  courseController.updateCourse,
);
router.delete("/:id", restrictTo("admin"), courseController.deleteCourse);

router.post(
  "/:id/assignments",
  restrictTo("instructor", "admin"),
  courseController.assignInstructor,
);
router.get("/:id/assignments", courseController.listAssignments);
router.delete(
  "/:id/assignments/:assignmentId",
  restrictTo("admin"),
  courseController.unassignInstructor,
);

router.use("/:courseId/questions", questionRoutes);

export default router;
