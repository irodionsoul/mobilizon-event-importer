import type { NextFunction, Request, Response } from "express";

export const checkLogin = () => {
    return (req: Request, res: Response, next: NextFunction) => {
      if (!req.session.user) {
        res.status(403).send('Access denied');
        return;
      }
      next();
    };
  };