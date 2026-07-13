import { Router } from "express";
import * as institutionController from "../controllers/institution.controller.js";
import { protect, restrictTo } from "../middleware/auth.middleware.js";
import { validate } from "../middleware/validate.middleware.js";
import {
  createInstitutionSchema,
  updateInstitutionSchema,
} from "../validators/institution.validator.js";

const router = Router();

router.get("/", institutionController.listInstitutions);
router.get("/:id", institutionController.getInstitution);

router.use(protect, restrictTo("admin"));
router.post(
  "/",
  validate(createInstitutionSchema),
  institutionController.createInstitution,
);
router.patch(
  "/:id",
  validate(updateInstitutionSchema),
  institutionController.updateInstitution,
);
router.delete("/:id", institutionController.deleteInstitution);

export default router;
