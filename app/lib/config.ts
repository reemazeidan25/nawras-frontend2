// app/lib/config.ts
const raw =
  process.env.NEXT_PUBLIC_API_URL ||
  process.env.NEXT_PUBLIC_BACKEND_URL ||
  "https://nawras-backend.onrender.com";

export const BACKEND = raw.startsWith("http")
  ? raw.replace(/^http:\/\//, "https://").replace(/\/$/, "")
  : `https://${raw}`.replace(/\/$/, "");
