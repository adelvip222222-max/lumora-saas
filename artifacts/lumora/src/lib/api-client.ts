/**
 * HTTP API client — calls the Express backend instead of MongoDB directly.
 * All data operations go through this instead of Next.js "use server" actions.
 */

const BASE_URL = (() => {
  if (typeof window === "undefined") return "";
  // In Replit: same origin proxied through the dev server
  // The API server runs on a different port but is proxied under /api-server path
  // We need to determine the API URL dynamically
  const apiUrl = (import.meta as any).env?.VITE_API_URL;
  if (apiUrl) return apiUrl;
  // Default: relative path if served from same origin, or env var
  return "";
})();

function getApiBase(): string {
  // Try environment variable first (set in vite.config.ts define)
  const envUrl = typeof __API_URL__ !== "undefined" ? __API_URL__ : "";
  if (envUrl) return envUrl;
  return BASE_URL;
}

function getAuthToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("auth_token") || sessionStorage.getItem("auth_token") || null;
}

export function setAuthToken(token: string) {
  if (typeof window !== "undefined") {
    localStorage.setItem("auth_token", token);
  }
}

export function clearAuthToken() {
  if (typeof window !== "undefined") {
    localStorage.removeItem("auth_token");
    sessionStorage.removeItem("auth_token");
  }
}

async function request<T = any>(
  path: string,
  options: RequestInit = {}
): Promise<{ success: boolean; data?: T; error?: string; message?: string }> {
  const base = getApiBase();
  const url = `${base}/api${path}`;
  const token = getAuthToken();

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string>),
  };

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  try {
    const res = await fetch(url, { ...options, headers });
    const json = await res.json();

    if (!res.ok && !json.success) {
      return { success: false, error: json.error || `HTTP ${res.status}` };
    }

    return json;
  } catch (err: any) {
    console.error(`[API] ${options.method || "GET"} ${path} failed:`, err);
    return { success: false, error: "تعذر الاتصال بالخادم" };
  }
}

// ─── Plans ────────────────────────────────────────────────────────────────────
export const plansApi = {
  getPublic: () => request("/plans"),
};

// ─── Auth ─────────────────────────────────────────────────────────────────────
export const authApi = {
  login: (email: string, password: string) =>
    request("/auth/login", { method: "POST", body: JSON.stringify({ email, password }) }),

  register: (data: { name: string; email: string; password: string }) =>
    request("/auth/register", { method: "POST", body: JSON.stringify(data) }),

  session: () => request("/auth/session"),

  signout: () => {
    clearAuthToken();
    return request("/auth/signout", { method: "POST" });
  },
};

// ─── Stores ───────────────────────────────────────────────────────────────────
export const storesApi = {
  getMyStores: () => request("/stores/me"),

  getBySlug: (slug: string) => request(`/stores/${slug}`),

  create: (data: any) =>
    request("/stores", { method: "POST", body: JSON.stringify(data) }),

  update: (slug: string, data: any) =>
    request(`/stores/${slug}`, { method: "PATCH", body: JSON.stringify(data) }),

  updateTemplate: (slug: string, template: string) =>
    request(`/stores/${slug}`, { method: "PATCH", body: JSON.stringify({ storeTemplate: template }) }),
};

// ─── Products ─────────────────────────────────────────────────────────────────
export const productsApi = {
  list: (storeSlug: string, params?: { page?: number; limit?: number; search?: string; featured?: boolean }) => {
    const qs = new URLSearchParams();
    if (params?.page) qs.set("page", String(params.page));
    if (params?.limit) qs.set("limit", String(params.limit));
    if (params?.search) qs.set("search", params.search);
    if (params?.featured) qs.set("featured", "true");
    return request(`/products/${storeSlug}?${qs.toString()}`);
  },

  getBySlug: (storeSlug: string, productSlug: string) =>
    request(`/products/${storeSlug}/slug/${productSlug}`),
};

// ─── Orders ───────────────────────────────────────────────────────────────────
export const ordersApi = {
  list: (storeSlug: string, params?: { page?: number; limit?: number; status?: string; search?: string }) => {
    const qs = new URLSearchParams();
    if (params?.page) qs.set("page", String(params.page));
    if (params?.limit) qs.set("limit", String(params.limit));
    if (params?.status) qs.set("status", params.status);
    if (params?.search) qs.set("search", params.search);
    return request(`/orders/${storeSlug}?${qs.toString()}`);
  },

  updateStatus: (storeSlug: string, orderId: string, status: string) =>
    request(`/orders/${storeSlug}/${orderId}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    }),
};
