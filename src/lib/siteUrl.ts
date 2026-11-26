/**
 * Public URL of the deployed site. Set NEXT_PUBLIC_SITE_URL at build time once the real domain
 * exists; the fallback is a placeholder Vercel URL (see Memory.md).
 */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://nishant-tubnani.vercel.app").replace(/\/$/, "");
