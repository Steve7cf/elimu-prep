import { Router } from "express";
import * as enrollmentController from "../controllers/enrollment.controller.js";
import { protect, restrictTo } from "../middleware/auth.middleware.js";

const router = Router();
router.use(protect);
router.use(restrictTo("student"));
router.get("/me/enrollment", enrollmentController.getMyEnrollment);
router.post("/me/enrollment", enrollmentController.createMyEnrollment);

export default router;
