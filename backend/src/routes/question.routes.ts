import { Router } from "express";
import * as questionController from "../controllers/question.controller.js";
import { restrictTo } from "../middleware/auth.middleware.js";
import { validate } from "../middleware/validate.middleware.js";
import {
  createQuestionSchema,
  updateQuestionSchema,
} from "../validators/question.validator.js";

const router = Router({ mergeParams: true });

router.get("/", questionController.listQuestions);
router.get("/:id", questionController.getQuestion);
router.post(
  "/",
  restrictTo("instructor", "admin"),
  validate(createQuestionSchema),
  questionController.createQuestion,
);
router.patch(
  "/:id",
  restrictTo("instructor", "admin"),
  validate(updateQuestionSchema),
  questionController.updateQuestion,
);
router.patch(
  "/:id/approve",
  restrictTo("instructor", "admin"),
  questionController.approveQuestion,
);
router.delete(
  "/:id",
  restrictTo("instructor", "admin"),
  questionController.deleteQuestion,
);

export default router;
