import { track as vercelTrack } from '@vercel/analytics';

/**
 * Conversion events (phone / Viber / form). Vercel shows custom events only on
 * the Pro plan; on Hobby the call is harmless.
 */
export function track(event: string, data?: Record<string, string>) {
  try {
    vercelTrack(event, data);
  } catch {
    /* analytics must never break the UI */
  }
}
