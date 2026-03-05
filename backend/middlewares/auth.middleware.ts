import type { Request, Response, NextFunction } from "express";
import { verifyToken } from "../utils/jwt";
import { AppError } from "../utils/errors";

declare global {
  namespace Express {
    interface Request {
      user?: { sub: string; email: string };
    }
  }
}

export const authenticate = (
  req: Request,
  _res: Response,
  next: NextFunction,
): void => {
  try {
    const authHeader = req.headers["authorization"];
    if (!authHeader?.startsWith("Bearer ")) {
      throw new AppError("Avtorizatsiya tokeni topilmadi", 401, "UNAUTHORIZED");
    }

    const token = authHeader.slice(7);
    const payload = verifyToken(token);
    req.user = { sub: payload.sub, email: payload.email };
    next();
  } catch {
    next(
      new AppError("Token yaroqsiz yoki muddati o'tgan", 401, "UNAUTHORIZED"),
    );
  }
};
