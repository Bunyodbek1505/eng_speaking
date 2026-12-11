import "dotenv/config";

export const env = {
  PORT: Number(process.env.PORT || 5000),
  GROQ_API_KEY: process.env.GROQ_API_KEY?.trim(),
};
