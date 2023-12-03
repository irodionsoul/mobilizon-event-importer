import type { NextFunction, Request, Response } from "express";

export const checkLogin = () => {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.session.user) {
      res.status(403).render("errors/403");
      return;
    }
    next();
  };
};
