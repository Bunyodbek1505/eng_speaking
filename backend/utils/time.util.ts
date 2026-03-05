// FILE: utils/time.util.ts
// Utility to calculate session expiration timestamps.

/**
 * Returns a Date that is `durationMin` minutes from now.
 */
export const expiresAt = (durationMin: number): Date => {
  return new Date(Date.now() + durationMin * 60_000);
};
