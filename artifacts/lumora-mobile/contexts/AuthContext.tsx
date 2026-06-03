// @ts-ignore
import React, { createContext, useContext, useEffect, useState, ReactNode } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { authApi, storesApi, setAuthToken, clearAuthToken, getAuthToken, notificationsApi } from "@/lib/api";
import * as Notifications from "expo-notifications";
import * as Device from "expo-device";
import Constants from "expo-constants";
import { Platform } from "react-native";

interface Store {
  _id: string;
  name: string;
  slug: string;
  logo?: string;
}

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
}

interface AuthContextValue {
  user: User | null;
  stores: Store[];
  activeStore: Store | null;
  setActiveStore: (store: Store) => void;
  loading: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

async function getExpoPushToken(): Promise<string | null> {
  if (!Device.isDevice) return null;
  if (Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync("orders", {
      name: "New Orders",
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: "#6366f1",
      sound: "default",
    });
  }
  const existing = (await Notifications.getPermissionsAsync()) as any;
  let granted: boolean = existing.granted ?? existing.status === "granted";
  if (!granted) {
    const result = (await Notifications.requestPermissionsAsync()) as any;
    granted = result.granted ?? result.status === "granted";
  }
  if (!granted) return null;
  try {
    const projectId =
      (Constants.expoConfig?.extra as any)?.eas?.projectId ??
      (Constants as any).easConfig?.projectId;
    const data = await Notifications.getExpoPushTokenAsync(
      projectId ? { projectId } : undefined
    );
    return data.data;
  } catch (err) {
    console.warn("[notifications] getExpoPushTokenAsync failed:", err, "Ensure the app has a valid projectId configured in app.json extra.eas.projectId for EAS builds.");
    return null;
  }
}

async function registerPushTokenForStore(storeSlug: string) {
  try {
    const token = await getExpoPushToken();
    if (token) {
      const result = await notificationsApi.registerToken(token, storeSlug);
      if (!result.success) {
        console.warn("[notifications] Failed to register push token for store:", storeSlug, result.error);
      }
    }
  } catch {
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [stores, setStores] = useState<Store[]>([]);
  const [activeStore, setActiveStoreState] = useState<Store | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    initSession();
  }, []);

  async function initSession() {
    try {
      const token = await getAuthToken();
      if (!token) { setLoading(false); return; }

      const sessionRes = await authApi.session();
      if (sessionRes.success && sessionRes.data?.user) {
        setUser(sessionRes.data.user);
        await loadStores();
      } else {
        await clearAuthToken();
      }
    } catch {
    } finally {
      setLoading(false);
    }
  }

  async function loadStores() {
    const res = await storesApi.getMyStores();
    if (res.success && res.data) {
      const storeList: Store[] = res.data;
      setStores(storeList);
      const saved = await AsyncStorage.getItem("active_store_slug");
      const found = saved ? storeList.find((s) => s.slug === saved) : null;
      const chosen = found || storeList[0] || null;
      setActiveStoreState(chosen);
      if (chosen) {
        registerPushTokenForStore(chosen.slug);
      }
    }
  }

  async function setActiveStore(store: Store) {
    setActiveStoreState(store);
    await AsyncStorage.setItem("active_store_slug", store.slug);
    registerPushTokenForStore(store.slug);
  }

  async function login(email: string, password: string) {
    const res = await authApi.login(email, password);
    if (res.success && res.data?.token) {
      await setAuthToken(res.data.token);
      setUser(res.data.user);
      await loadStores();
      return { success: true };
    }
    return { success: false, error: res.error || "Login failed" };
  }

  async function logout() {
    if (activeStore) {
      try {
        await notificationsApi.unregisterToken(activeStore.slug);
      } catch {
      }
    }
    await authApi.signout();
    setUser(null);
    setStores([]);
    setActiveStoreState(null);
  }

  return (
    <AuthContext.Provider value={{ user, stores, activeStore, setActiveStore, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
