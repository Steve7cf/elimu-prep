import { Router } from "express";
import * as programController from "../controllers/program.controller.js";
import { protect, restrictTo } from "../middleware/auth.middleware.js";
import { validate } from "../middleware/validate.middleware.js";
import {
  createProgramSchema,
  updateProgramSchema,
} from "../validators/program.validator.js";

const router = Router();

router.get("/", programController.listPrograms);
router.get("/:id", programController.getProgram);

router.use(protect);
router.post(
  "/",
  restrictTo("instructor", "admin"),
  validate(createProgramSchema),
  programController.createProgram,
);
router.patch(
  "/:id",
  restrictTo("admin"),
  validate(updateProgramSchema),
  programController.updateProgram,
);
router.delete("/:id", restrictTo("admin"), programController.deleteProgram);

export default router;
