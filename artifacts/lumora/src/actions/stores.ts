// src/actions/stores.ts
// ✅ يستدعي Express API بدلاً من MongoDB مباشرة
import { storesApi } from "@/lib/api-client";
import { z } from "zod";
import type { ApiResponse } from "@/types";
import type { IStore } from "@/models/Store";

// Stubs for unused imports
const _connectToDatabase = null, _auth = null, _serialize = null;
const _ensureDefaultPlans = null, _createStoreSubscription = null, _cleanupStoreMediaOnUpdate = null;

// ─── Validation schemas ───────────────────────────────────────────────────────
const createStoreSchema = z.object({
  name: z.string().min(2).max(100).trim(),
  nameAr: z.string().min(2).max(100).trim(),
  slug: z.string().min(3).max(50).regex(/^[a-z0-9-]+$/, "Slug must be lowercase letters, numbers, and hyphens only").trim(),
  description: z.string().max(500).optional(),
  descriptionAr: z.string().max(500).optional(),
  logo: z.string().optional(),
  phone: z.string().optional(),
  address: z.string().optional(),
});

const updateStoreSchema = z.object({
  storeId: z.string().min(1),
  name: z.string().min(2).max(100).trim().optional(),
  nameEn: z.string().min(2).max(100).trim().optional(),
  slug: z.string().min(3).max(50).regex(/^[a-z0-9-]+$/).trim().optional(),
  description: z.string().max(2000).optional(),
  descriptionEn: z.string().max(2000).optional(),
  shortBio: z.string().max(200).optional(),
  shortBioEn: z.string().max(200).optional(),
  logo: z.string().optional(),
  logoPublicId: z.string().optional(),
  coverImage: z.string().optional(),
  coverPublicId: z.string().optional(),
  favicon: z.string().optional(),
  faviconPublicId: z.string().optional(),
  email: z.string().email().optional(),
  phone: z.string().optional(),
  address: z.string().max(500).optional(),
  isActive: z.boolean().optional(),
  settings: z
    .object({
      currency: z.string().min(3).max(3).optional(),
      language: z.enum(["ar", "en"]).optional(),
      timezone: z.string().optional(),
      dateFormat: z.string().optional(),
      theme: z
        .object({
          primaryColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/).optional(),
          secondaryColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/).optional(),
        })
        .optional(),
    })
    .optional(),
  seo: z
    .object({
      title: z.string().max(120).optional(),
      titleEn: z.string().max(120).optional(),
      description: z.string().max(300).optional(),
      descriptionEn: z.string().max(300).optional(),
      keywords: z.array(z.string()).optional(),
    })
    .optional(),
});

// ─── Create store ─────────────────────────────────────────────────────────────
export async function createStoreAction(rawData: {
  name: string;
  slug: string;
  description: string;
  shortBio?: string;
  email: string;
  phone?: string;
  address?: string;
  logo?: string;
  coverImage?: string;
  primaryColor?: string;
}): Promise<ApiResponse<{ storeId: string; slug: string }>> {
  try {
    const result = await storesApi.create({
      name: rawData.name, slug: rawData.slug, description: rawData.description,
      email: rawData.email, phone: rawData.phone, address: rawData.address,
      logo: rawData.logo, coverImage: rawData.coverImage,
      settings: { theme: { primaryColor: rawData.primaryColor || "#f97316" } },
    });
    if (!result.success) return { success: false, error: result.error || "فشل إنشاء المتجر" };
    const store = result.data;
    return { success: true, data: { storeId: store._id, slug: store.slug }, message: "تم إنشاء المتجر بنجاح" };
  } catch (error) {
    console.error("Create store error:", error);
    return { success: false, error: "فشل إنشاء المتجر" };
  }
}

// ─── Get store by slug (public) ───────────────────────────────────────────────
export async function getStoreBySlugAction(slug: string): Promise<ApiResponse<any>> {
  if (!slug) return { success: false, error: "Slug is required" };
  try {
    const result = await storesApi.getBySlug(slug);
    if (!result.success) return { success: false, error: result.error || "Store not found" };
    return { success: true, data: result.data };
  } catch (error) {
    return { success: false, error: "Failed to fetch store" };
  }
}

// ─── Get store by slug (direct) ───────────────────────────────────────────────
export async function getStoreBySlug(slug: string) {
  const result = await storesApi.getBySlug(slug);
  return result.data || null;
}

// ─── Get my stores (for current tenant) ───────────────────────────────────────
export async function getMyStoresAction(): Promise<ApiResponse<IStore[]>> {
  try {
    const result = await storesApi.getMyStores();
    if (!result.success) return { success: false, error: result.error || "Authentication required" };
    return { success: true, data: result.data as unknown as IStore[] };
  } catch (err) {
    console.error("Get stores error:", err);
    return { success: false, error: "Failed to fetch stores" };
  }
}

// ─── Get store settings (for dashboard) ──────────────────────────────────────
export async function getStoreSettingsAction(
  storeSlug: string
): Promise<ApiResponse<Record<string, unknown>>> {
  try {
    const result = await storesApi.getBySlug(storeSlug);
    if (!result.success) return { success: false, error: result.error || "Store not found or access denied" };
    return { success: true, data: result.data as Record<string, unknown> };
  } catch (err) {
    return { success: false, error: "Failed to fetch store settings" };
  }
}

// ─── Update store settings ────────────────────────────────────────────────────
export async function updateStoreAction(rawData: unknown): Promise<ApiResponse> {
  const parsed = updateStoreSchema.safeParse(rawData);
  if (!parsed.success) {
    return { success: false, error: "Validation failed", errors: parsed.error.flatten().fieldErrors as Record<string, string[]> };
  }

  const { storeId, settings: settingsPatch, seo: seoPatch, ...rest } = parsed.data;

  try {
    // We need the store slug to call the API — fetch store by ID first
    // Since we have storeId but need slug, use a simple lookup
    const storeRes = await fetch(`/api/stores`, { headers: { Authorization: `Bearer ${typeof window !== "undefined" ? localStorage.getItem("auth_token") || "" : ""}` } });
    const storesData = await storeRes.json();
    const store = (storesData.data || []).find((s: any) => s._id === storeId || s._id?.toString() === storeId);
    const slug = store?.slug || storeId;

    const updatePayload: Record<string, unknown> = { ...rest };
    if (settingsPatch) updatePayload.settings = settingsPatch;
    if (seoPatch) updatePayload.seo = seoPatch;

    const result = await storesApi.update(slug, updatePayload);
    if (!result.success) return { success: false, error: result.error || "Failed to update store" };
    return { success: true, message: "Store updated successfully" };
  } catch (err) {
    console.error("Update store error:", err);
    return { success: false, error: "Failed to update store" };
  }
}

// ─── Delete store (soft delete) ───────────────────────────────────────────────
export async function deleteStoreAction(storeId: string): Promise<ApiResponse> {
  try {
    // Soft delete via update
    const result = await storesApi.update(storeId, { isActive: false, isDeleted: true });
    if (!result.success) return { success: false, error: result.error || "Store not found" };
    return { success: true, message: "Store deleted successfully" };
  } catch (err) {
    console.error("Delete store error:", err);
    return { success: false, error: "Failed to delete store" };
  }
}