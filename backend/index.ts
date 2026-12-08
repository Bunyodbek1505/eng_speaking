import "dotenv/config";
import { connectDB } from "./config/db";
import app from "./app";
import { env } from "./config/env";

const bootstrap = async (): Promise<void> => {
  app.listen(env.PORT, "0.0.0.0", () => {
    console.log(`🚀  Server running on http://0.0.0.0:${env.PORT}`);
    console.log(`    ENV: ${env.NODE_ENV}`);
  });

  const dbConnected = await connectDB();
  if (!dbConnected) {
    console.warn(
      "⚠️  Database unavailable. Lesson endpoints can still work for existing JWT sessions, but DB-backed auth/profile features may fail until MongoDB is reachable.",
    );
  }
};

bootstrap().catch((err: unknown) => {
  console.error("❌  Failed to start server:", err);
  process.exit(1);
});
