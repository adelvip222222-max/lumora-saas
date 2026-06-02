// @ts-ignore
import React, { createContext, useContext, useEffect, useState, ReactNode } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { authApi, storesApi, setAuthToken, clearAuthToken, getAuthToken } from "@/lib/api";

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
      // silent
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
      setActiveStoreState(found || storeList[0] || null);
    }
  }

  async function setActiveStore(store: Store) {
    setActiveStoreState(store);
    await AsyncStorage.setItem("active_store_slug", store.slug);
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
