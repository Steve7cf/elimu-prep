import type { Request, Response } from "express";
import { catchAsync } from "../utils/catchAsync.js";
import * as institutionService from "../services/institution.service.js";

export const createInstitution = catchAsync(
  async (req: Request, res: Response) => {
    const institution = await institutionService.createInstitution(req.body);
    res.status(201).json({ institution });
  },
);

export const listInstitutions = catchAsync(
  async (req: Request, res: Response) => {
    const region =
      typeof req.query.region === "string" ? req.query.region : undefined;
    const institutions = await institutionService.listInstitutions(region);
    res.status(200).json({ institutions });
  },
);

export const getInstitution = catchAsync(
  async (req: Request<{ id: string }>, res: Response) => {
    const institution = await institutionService.getInstitutionById(
      req.params.id,
    );
    res.status(200).json({ institution });
  },
);

export const updateInstitution = catchAsync(
  async (req: Request<{ id: string }>, res: Response) => {
    const institution = await institutionService.updateInstitution(
      req.params.id,
      req.body,
    );
    res.status(200).json({ institution });
  },
);

export const deleteInstitution = catchAsync(
  async (req: Request<{ id: string }>, res: Response) => {
    await institutionService.deleteInstitution(req.params.id);
    res.status(204).send();
  },
);
