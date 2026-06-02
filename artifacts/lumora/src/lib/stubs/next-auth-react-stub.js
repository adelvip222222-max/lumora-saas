// Browser stub for next-auth/react — backed by /api/auth/login HTTP endpoint
import { useState, useEffect, createContext, createElement } from "react";

const AUTH_KEY = "auth_token";

function getTokenPayload() {
  try {
    const token = typeof window !== "undefined" ? localStorage.getItem(AUTH_KEY) : null;
    if (!token) return null;
    const parts = token.split(".");
    if (parts.length !== 3) return null;
    const payload = JSON.parse(atob(parts[1].replace(/-/g, "+").replace(/_/g, "/")));
    if (payload.exp && payload.exp * 1000 < Date.now()) {
      localStorage.removeItem(AUTH_KEY);
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}

function buildSession(payload) {
  if (!payload) return null;
  return {
    user: {
      id: payload.id || payload.sub || "",
      name: payload.name || "",
      email: payload.email || "",
      image: payload.image || null,
      role: payload.role || "tenant_admin",
      tenantId: payload.tenantId || payload.id || "",
      stores: payload.stores || [],
    },
    expires: payload.exp ? new Date(payload.exp * 1000).toISOString() : "",
  };
}

function notify() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event("auth-token-changed"));
  }
}

export function useSession() {
  const [session, setSession] = useState(() => buildSession(getTokenPayload()));
  const [status, setStatus] = useState(() => {
    const p = getTokenPayload();
    return p ? "authenticated" : "unauthenticated";
  });

  useEffect(() => {
    function refresh() {
      const payload = getTokenPayload();
      const s = buildSession(payload);
      setSession(s);
      setStatus(s ? "authenticated" : "unauthenticated");
    }
    window.addEventListener("storage", refresh);
    window.addEventListener("auth-token-changed", refresh);
    return () => {
      window.removeEventListener("storage", refresh);
      window.removeEventListener("auth-token-changed", refresh);
    };
  }, []);

  return {
    data: session,
    status,
    update: async () => {
      const payload = getTokenPayload();
      const s = buildSession(payload);
      setSession(s);
      setStatus(s ? "authenticated" : "unauthenticated");
      return s;
    },
  };
}

/**
 * signIn("credentials", { email, password, redirect }) — calls /api/auth/login,
 * stores the JWT in localStorage, and emits "auth-token-changed" so useSession refreshes.
 * Returns { ok: true, error: null } on success or { ok: false, error: string } on failure.
 */
export async function signIn(provider, options = {}) {
  if (provider === "credentials") {
    const { email, password, redirect = false, callbackUrl = "/dashboard" } = options;
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const json = await res.json();

      if (!res.ok || !json.success) {
        const code = json.error || "CredentialsSignin";
        return { ok: false, error: code, status: res.status, url: null };
      }

      // Store token
      if (json.token && typeof window !== "undefined") {
        localStorage.setItem(AUTH_KEY, json.token);
        notify();
      }

      if (redirect) {
        window.location.href = callbackUrl;
        return { ok: true, error: null, status: 200, url: callbackUrl };
      }

      return { ok: true, error: null, status: 200, url: callbackUrl };
    } catch (err) {
      return { ok: false, error: "NetworkError", status: 0, url: null };
    }
  }

  // Fallback for other providers (not used)
  const callbackUrl = options.callbackUrl || "/dashboard";
  if (typeof window !== "undefined") {
    window.location.href = `/login?callbackUrl=${encodeURIComponent(callbackUrl)}`;
  }
  return { ok: false, error: "unsupported_provider", status: 0, url: null };
}

export function signOut({ redirectTo = "/" } = {}) {
  if (typeof window !== "undefined") {
    localStorage.removeItem(AUTH_KEY);
    notify();
    window.location.href = redirectTo;
  }
  return Promise.resolve({ url: redirectTo });
}

const SessionContext = createContext(null);

export function SessionProvider({ children, session: initialSession }) {
  return createElement(SessionContext.Provider, { value: initialSession || null }, children);
}

export function getSession() {
  return Promise.resolve(buildSession(getTokenPayload()));
}

export function getCsrfToken() {
  return Promise.resolve("");
}

export function getProviders() {
  return Promise.resolve({
    credentials: { id: "credentials", name: "Credentials", type: "credentials" },
  });
}
