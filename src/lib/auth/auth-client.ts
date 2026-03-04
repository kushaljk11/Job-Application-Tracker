import { createAuthClient } from "better-auth/react";

function resolveAuthBaseUrl() {
  const raw = process.env.NEXT_PUBLIC_BETTER_AUTH_URL?.trim();
  const browserOrigin = typeof window !== "undefined" ? window.location.origin : null;

  if (raw) {
    // Support accidental inline comments/spaces in env values.
    const sanitized = raw.split(/\s+/)[0];
    const normalized = sanitized.replace(/\/+$/, "");

    // In local dev, prefer the active browser origin so auth calls don't
    // accidentally target a stale port (e.g. 3000 while app runs on 3001).
    if (
      browserOrigin &&
      normalized.startsWith("http://localhost:") &&
      normalized !== browserOrigin
    ) {
      return browserOrigin;
    }

    return normalized;
  }

  if (browserOrigin) {
    return browserOrigin;
  }

  return "http://localhost:3000";
}

export const authClient = createAuthClient({
  baseURL: resolveAuthBaseUrl(),
});

export const { signIn, signUp, signOut, useSession } = authClient;
