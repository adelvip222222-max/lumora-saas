// Browser stub for next-auth/react — replaces Next.js session with JWT from localStorage
import { useState, useEffect, createContext, useContext, createElement } from "react";

function getTokenPayload() {
  try {
    const token = typeof window !== "undefined" ? localStorage.getItem("auth_token") : null;
    if (!token) return null;
    const parts = token.split(".");
    if (parts.length !== 3) return null;
    const payload = JSON.parse(atob(parts[1].replace(/-/g, "+").replace(/_/g, "/")));
    if (payload.exp && payload.exp * 1000 < Date.now()) {
      localStorage.removeItem("auth_token");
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

export function signOut({ redirectTo = "/" } = {}) {
  if (typeof window !== "undefined") {
    localStorage.removeItem("auth_token");
    window.dispatchEvent(new Event("auth-token-changed"));
    window.location.href = redirectTo;
  }
  return Promise.resolve({ url: redirectTo });
}

export function signIn(provider, options = {}) {
  const callbackUrl = options.callbackUrl || "/dashboard";
  if (typeof window !== "undefined") {
    window.location.href = `/login?callbackUrl=${encodeURIComponent(callbackUrl)}`;
  }
  return Promise.resolve({ url: callbackUrl, ok: true, error: null });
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
  return Promise.resolve({ credentials: { id: "credentials", name: "Credentials", type: "credentials" } });
}
