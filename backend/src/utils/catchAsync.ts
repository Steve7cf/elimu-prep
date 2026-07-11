import type { Request, Response, NextFunction, RequestHandler } from "express";

export const catchAsync = <
  P = Record<string, string>,
  ResBody = any,
  ReqBody = any,
  ReqQuery = any,
>(
  fn: (
    req: Request<P, ResBody, ReqBody, ReqQuery>,
    res: Response,
    next: NextFunction,
  ) => Promise<void>,
): RequestHandler<P, ResBody, ReqBody, ReqQuery> => {
  return (req, res, next) => {
    Promise.resolve(
      fn(req as Request<P, ResBody, ReqBody, ReqQuery>, res, next),
    ).catch(next);
  };
};
