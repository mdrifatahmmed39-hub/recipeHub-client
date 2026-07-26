import { createAuthClient } from "better-auth/react";

// Points at the Next.js app itself (/api/auth/*).
// No secret here — secret lives only in lib/auth.js on the server.
export const authClient = createAuthClient({
  baseURL: process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
});
