import { Router } from "express";
import * as pastPaperController from "../controllers/pastPaper.controller.js";
import { restrictTo } from "../middleware/auth.middleware.js";
import { uploadPdf } from "../middleware/upload.middleware.js";

const router = Router({ mergeParams: true });

router.get("/", pastPaperController.listPastPapers);
router.get("/:id", pastPaperController.getPastPaper);

router.post(
  "/",
  restrictTo("instructor", "admin"),
  uploadPdf,
  pastPaperController.uploadPastPaper,
);

router.post(
  "/:id/generate",
  restrictTo("instructor", "admin"),
  pastPaperController.generateQuestions,
);

export default router;
