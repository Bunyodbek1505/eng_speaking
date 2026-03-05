import type { Request, Response, NextFunction } from "express";
import { registerSchema, loginSchema } from "../validation/auth.schema";
import { register, login } from "../services/auth.service";
import { ok, fail } from "../utils/response";
import { UserModel } from "../models/user.model";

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

export const meController = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const userId = req.user?.sub;
    const user = await UserModel.findById(userId).select("-passwordHash");
    if (!user) {
      fail(res, "Foydalanuvchi topilmadi", 404, "NOT_FOUND");
      return;
    }
    ok(res, { id: user._id, email: user.email, name: user.name });
  } catch (err) {
    next(err);
  }
};
