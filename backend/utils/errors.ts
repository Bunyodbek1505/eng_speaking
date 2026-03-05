import type { Request, Response, NextFunction } from "express";

export class AppError extends Error {
  constructor(
    public message: string,
    public statusCode: number = 400,
    public code: string = "APP_ERROR",
  ) {
    super(message);
    this.name = "AppError";
    Error.captureStackTrace(this, this.constructor);
  }
}

export const errorHandler = (
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void => {
  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      ok: false,
      error: { message: err.message, code: err.code },
    });
    return;
  }

  // Mongoose duplicate key
  if (
    typeof err === "object" &&
    err !== null &&
    "code" in err &&
    (err as { code: number }).code === 11000
  ) {
    res.status(409).json({
      ok: false,
      error: { message: "Email already in use", code: "DUPLICATE_EMAIL" },
    });
    return;
  }

  const message = err instanceof Error ? err.message : "Internal server error";
  console.error("[ERROR]", err);
  res
    .status(500)
    .json({ ok: false, error: { message, code: "INTERNAL_ERROR" } });
};
