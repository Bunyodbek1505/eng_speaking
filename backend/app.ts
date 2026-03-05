import express, { Request, Response } from "express";
import cors from "cors";
import helmet from "helmet";
import authRoutes from "./routes/auth.routes";
import lessonRoutes from "./routes/lesson.routes";
import { errorHandler } from "./utils/errors";

const app = express();

// ── Security & parsing middleware ──────────────────────────────
app.use(helmet());
app.use(cors());
app.use(express.json());

// ── Health ────────────────────────────────────────────────────
app.get("/health", (_req: Request, res: Response) => {
  res.json({ ok: true, data: { status: "healthy" } });
});

app.get("/api", (_req: Request, res: Response) => {
  res.json({ ok: true, data: { message: "API is running" } });
});

// ── Routes ────────────────────────────────────────────────────
app.use("/api/auth", authRoutes);
app.use("/api/lessons", lessonRoutes);

// ── Global error handler (must be last) ──────────────────────
app.use(errorHandler);

export default app;
