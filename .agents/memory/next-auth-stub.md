---
name: Next-auth browser stub
description: How to replace next-auth/react in Vite browser builds to avoid CLIENT_FETCH_ERROR
---

The project uses next-auth types/session in many components. In a Vite browser build, next-auth tries to fetch /api/auth/session and fails.

**Rule:** Alias `next-auth/react` → `src/lib/stubs/next-auth-react-stub.js` in vite.config.ts resolve.alias.

**Why:** next-auth is a Next.js server package. In Vite+React, useSession must read JWT from localStorage instead.

**How to apply:** The stub provides useSession(), signOut(), signIn(), SessionProvider() using localStorage.getItem("auth_token"). The stub fires a "auth-token-changed" custom event when token changes.
