/**
 * Build a base URL that works from any device on the same network.
 * If the .env value contains "localhost" or "127.0.0.1", swap it for
 * the hostname the browser is actually using (e.g. 192.168.x.x).
 */
function resolveApiUrl(raw: string): string {
  const url = new URL(raw);
  if (url.hostname === 'localhost' || url.hostname === '127.0.0.1') {
    url.hostname = window.location.hostname;
  }
  return url.toString().replace(/\/$/, ''); // strip trailing slash
}

export const env = {
  API_BASE_URL: resolveApiUrl(import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api'),
} as const;
