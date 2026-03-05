import 'dotenv/config';
import { env } from './config/env';
import { connectDB } from './config/db';
import app from './app';

const bootstrap = async (): Promise<void> => {
  await connectDB();

  app.listen(env.PORT, () => {
    console.log(`Ì∫Ä  Server running on http://localhost:${env.PORT}`);
    console.log(`    ENV: ${env.NODE_ENV}`);
  });
};

bootstrap().catch((err: unknown) => {
  console.error('‚ùå  Failed to start server:', err);
  process.exit(1);
});
