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

router.use(protect, restrictTo("admin"));
router.post(
  "/",
  validate(createProgramSchema),
  programController.createProgram,
);
router.patch(
  "/:id",
  validate(updateProgramSchema),
  programController.updateProgram,
);
router.delete("/:id", programController.deleteProgram);

export default router;
