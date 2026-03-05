import type { Request, Response, NextFunction } from "express";
import { registerSchema, loginSchema } from "../validation/auth.schema";
import { register, login } from "../services/auth.service";
import { ok, fail } from "../utils/response";

export const registerController = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const parsed = registerSchema.safeParse(req.body);
    if (!parsed.success) {
      const message = parsed.error.issues.map((i) => i.message).join("; ");
      fail(res, message, 422, "VALIDATION_ERROR");
      return;
    }
    const result = await register(parsed.data);
    ok(res, result, 201);
  } catch (err) {
    next(err);
  }
};

export const loginController = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      const message = parsed.error.issues.map((i) => i.message).join("; ");
      fail(res, message, 422, "VALIDATION_ERROR");
      return;
    }
    const result = await login(parsed.data);
    ok(res, result, 200);
  } catch (err) {
    next(err);
  }
};
