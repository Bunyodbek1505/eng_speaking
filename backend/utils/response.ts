import type { Response } from "express";

export const ok = <T>(res: Response, data: T, status = 200): void => {
  res.status(status).json({ ok: true, data });
};

export const fail = (
  res: Response,
  message: string,
  status = 400,
  code?: string,
): void => {
  res
    .status(status)
    .json({ ok: false, error: { message, code: code ?? "ERROR" } });
};
