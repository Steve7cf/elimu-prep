import { Router } from "express";
import * as userController from "../controllers/user.controller.js";
import { protect, restrictTo } from "../middleware/auth.middleware.js";

const router = Router();
router.use(protect);
router.patch(
  "/me/department",
  restrictTo("instructor"),
  userController.setMyDepartment,
);

export default router;
