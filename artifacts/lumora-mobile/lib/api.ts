import AsyncStorage from "@react-native-async-storage/async-storage";

const AUTH_TOKEN_KEY = "spiderdev_auth_token";

export async function getAuthToken(): Promise<string | null> {
  return AsyncStorage.getItem(AUTH_TOKEN_KEY);
}

export async function setAuthToken(token: string): Promise<void> {
  await AsyncStorage.setItem(AUTH_TOKEN_KEY, token);
}

export async function clearAuthToken(): Promise<void> {
  await AsyncStorage.removeItem(AUTH_TOKEN_KEY);
}

function getApiBase(): string {
  const domain = process.env.EXPO_PUBLIC_DOMAIN;
  if (domain) return `https://${domain}`;
  return "";
}

async function request<T = any>(
  path: string,
  options: RequestInit = {}
): Promise<{ success: boolean; data?: T; error?: string; message?: string }> {
  const base = getApiBase();
  const url = `${base}/api${path}`;
  const token = await getAuthToken();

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
    return { success: false, error: "Connection failed" };
  }
}

export const authApi = {
  login: (email: string, password: string) =>
    request("/auth/login", { method: "POST", body: JSON.stringify({ email, password }) }),

  session: () => request("/auth/session"),

  signout: async () => {
    await clearAuthToken();
    return request("/auth/signout", { method: "POST" });
  },
};

export const storesApi = {
  getMyStores: () => request("/stores/me"),
  getBySlug: (slug: string) => request(`/stores/${slug}`),
};

export const productsApi = {
  list: (storeSlug: string, params?: { page?: number; limit?: number; search?: string }) => {
    const qs = new URLSearchParams();
    if (params?.page) qs.set("page", String(params.page));
    if (params?.limit) qs.set("limit", String(params.limit));
    if (params?.search) qs.set("search", params.search);
    return request(`/products/${storeSlug}?${qs.toString()}`);
  },
};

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

export const analyticsApi = {
  getDashboardStats: (storeSlug: string) =>
    request(`/analytics/dashboard?storeSlug=${storeSlug}`),
};

export const notificationsApi = {
  registerToken: (token: string, storeSlug: string) =>
    request("/notifications/push-token", {
      method: "POST",
      body: JSON.stringify({ token, storeSlug }),
    }),

  unregisterToken: (storeSlug: string) =>
    request("/notifications/push-token", {
      method: "DELETE",
      body: JSON.stringify({ storeSlug }),
    }),
};
