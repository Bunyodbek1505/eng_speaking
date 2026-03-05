import { UserModel } from "../models/user.model";
import { hashPassword, comparePassword } from "../utils/hash";
import { signToken } from "../utils/jwt";
import { AppError } from "../utils/errors";
import type { RegisterInput, LoginInput } from "../validation/auth.schema";

export interface AuthResult {
  token: string;
  user: { id: string; email: string; name?: string };
}

export const register = async (input: RegisterInput): Promise<AuthResult> => {
  const { email, password, name } = input;

  const existing = await UserModel.findOne({ email });
  if (existing) {
    throw new AppError("Email already in use", 409, "EMAIL_TAKEN");
  }

  const passwordHash = await hashPassword(password);
  const created = await UserModel.create({
    email,
    passwordHash,
    name,
    lastLoginAt: new Date(),
  });

  const token = signToken({ sub: String(created._id), email: created.email });

  return {
    token,
    user: {
      id: String(created._id),
      email: created.email,
      name: created.name,
    },
  };
};

export const login = async (input: LoginInput): Promise<AuthResult> => {
  const { email, password } = input;

  const existing = await UserModel.findOne({ email });
  if (!existing) {
    throw new AppError("Invalid credentials", 401, "INVALID_CREDENTIALS");
  }

  const valid = await comparePassword(password, existing.passwordHash);
  if (!valid) {
    throw new AppError("Invalid credentials", 401, "INVALID_CREDENTIALS");
  }

  existing.lastLoginAt = new Date();
  await existing.save();

  const token = signToken({ sub: String(existing._id), email: existing.email });

  return {
    token,
    user: {
      id: String(existing._id),
      email: existing.email,
      name: existing.name,
    },
  };
};
