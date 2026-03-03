const envSchema = {
  VITE_API_BASE_URL: import.meta.env.VITE_API_BASE_URL as string,
} as const;

type EnvKey = keyof typeof envSchema;

function getEnv(key: EnvKey): string {
  const value = envSchema[key];
  if (!value) {
    throw new Error(`❌ Missing required environment variable: ${key}`);
  }
  return value;
}

export const env = {
  API_BASE_URL: getEnv('VITE_API_BASE_URL'),
} as const;
