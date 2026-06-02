// src/actions/auth.ts
// ✅ يستدعي Express API بدلاً من NextAuth/MongoDB مباشرة
import { authApi, setAuthToken, clearAuthToken } from "@/lib/api-client";
import { registerSchema } from "@/schemas/auth";
import type { ApiResponse } from "@/types";
import { z } from "zod";
import { STAFF_ROLES, MAX_STAFF_PER_TENANT, STAFF_ROLE_LABELS, type StaffRole } from "@/lib/auth/permissions";

// Stubs for unused server imports
const _signIn = null, _signOut = null, _connectToDatabase = null, _auth = null;

export async function loginAction(
  _prevState: ApiResponse,
  formData: FormData
): Promise<ApiResponse> {
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;

  try {
    const result = await authApi.login(email, password);
    if (result.success && result.data?.token) {
      setAuthToken(result.data.token);
      return { success: true, message: "تم تسجيل الدخول بنجاح", data: result.data };
    }
    return { success: false, error: result.error || "البريد الإلكتروني أو كلمة المرور غير صحيحة" };
  } catch (error) {
    console.error("Login error:", error);
    return { success: false, error: "فشل تسجيل الدخول" };
  }
}

// ✅ التسجيل للمستخدمين الجدد
export async function registerAction(
  rawData: unknown
): Promise<ApiResponse<{ userId: string }>> {
  const parsed = registerSchema.safeParse(rawData);
  if (!parsed.success) {
    return { success: false, error: "بيانات غير صالحة", errors: parsed.error.flatten().fieldErrors as Record<string, string[]> };
  }

  const { name, email, password } = parsed.data;
  try {
    const result = await authApi.register({ name, email, password });
    if (result.success && result.data?.token) {
      setAuthToken(result.data.token);
      return { success: true, data: { userId: result.data.user?.id || "" }, message: "تم إنشاء الحساب بنجاح" };
    }
    return { success: false, error: result.error || "فشل إنشاء الحساب" };
  } catch (error) {
    console.error("Register error:", error);
    return { success: false, error: "فشل إنشاء الحساب. يرجى المحاولة مرة أخرى." };
  }
}

// ✅ التسجيل للموظفين — يُرسَل إلى Express API
export async function registerStaffAction(
  rawData: unknown
): Promise<ApiResponse<{ userId: string }>> {
  try {
    const token = typeof window !== "undefined" ? localStorage.getItem("auth_token") : null;
    if (!token) return { success: false, error: "غير مصرح - يجب تسجيل الدخول أولاً" };
    const res = await fetch("/api/auth/staff/register", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify(rawData),
    });
    const json = await res.json();
    return json.success ? { success: true, data: { userId: json.data?.id || "" }, message: json.message } : { success: false, error: json.error || "فشل إضافة الموظف" };
  } catch (error) {
    return { success: false, error: "فشل إضافة الموظف" };
  }
}

// ✅ الحصول على موظفي المتجر
export async function getStoreStaffAction(
  storeSlug: string
): Promise<ApiResponse<unknown[]>> {
  try {
    const token = typeof window !== "undefined" ? localStorage.getItem("auth_token") : null;
    const res = await fetch(`/api/stores/${storeSlug}/staff`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
    const json = await res.json();
    return json.success ? { success: true, data: json.data || [] } : { success: false, error: json.error || "فشل تحميل فريق العمل" };
  } catch (error) {
    return { success: false, error: "فشل تحميل فريق العمل" };
  }
}

// ✅ تحديث حالة الموظف
export async function toggleStoreStaffAction(
  userId: string,
  isActive: boolean
): Promise<ApiResponse> {
  try {
    const token = typeof window !== "undefined" ? localStorage.getItem("auth_token") : null;
    const res = await fetch(`/api/staff/${userId}/toggle`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      body: JSON.stringify({ isActive }),
    });
    const json = await res.json();
    return json.success ? { success: true, message: json.message } : { success: false, error: json.error || "فشل تحديث الحساب" };
  } catch (error) {
    return { success: false, error: "فشل تحديث الحساب" };
  }
}

// ✅ حذف الموظف
export async function deleteStoreStaffAction(userId: string): Promise<ApiResponse> {
  try {
    const token = typeof window !== "undefined" ? localStorage.getItem("auth_token") : null;
    const res = await fetch(`/api/staff/${userId}`, {
      method: "DELETE",
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
    const json = await res.json();
    return json.success ? { success: true, message: json.message || "تم حذف الموظف" } : { success: false, error: json.error || "فشل الحذف" };
  } catch (error) {
    return { success: false, error: "فشل الحذف" };
  }
}

export async function logoutAction(): Promise<void> {
  clearAuthToken();
  if (typeof window !== "undefined") {
    window.location.href = "/";
  }
}

export async function changePasswordAction(
  rawData: unknown
): Promise<ApiResponse> {
  try {
    const token = typeof window !== "undefined" ? localStorage.getItem("auth_token") : null;
    if (!token) return { success: false, error: "Authentication required" };
    const res = await fetch("/api/auth/change-password", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify(rawData),
    });
    const json = await res.json();
    return json.success ? { success: true, message: "Password changed successfully" } : { success: false, error: json.error || "Failed to change password" };
  } catch (error) {
    return { success: false, error: "Failed to change password" };
  }
}

export async function updateProfileAction(
  rawData: unknown
): Promise<ApiResponse> {
  try {
    const token = typeof window !== "undefined" ? localStorage.getItem("auth_token") : null;
    if (!token) return { success: false, error: "Authentication required" };
    const res = await fetch("/api/auth/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify(rawData),
    });
    const json = await res.json();
    return json.success ? { success: true, message: "Profile updated successfully" } : { success: false, error: json.error || "Failed to update profile" };
  } catch (error) {
    return { success: false, error: "Failed to update profile" };
  }
}