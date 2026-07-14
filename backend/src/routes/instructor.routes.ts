import { Router } from "express";
import * as courseController from "../controllers/course.controller.js";
import { protect, restrictTo } from "../middleware/auth.middleware.js";

const router = Router();

router.use(protect);
router.use(restrictTo("instructor", "admin"));

router.get("/me/courses", courseController.listMyCourses);

export default router;
