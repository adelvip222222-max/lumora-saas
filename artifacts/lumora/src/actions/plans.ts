// ✅ يستدعي Express API بدلاً من MongoDB مباشرة في المتصفح
import { plansApi } from "@/lib/api-client";
import type { ApiResponse } from "@/types";

export interface PublicPlan {
  _id: string;
  name: string;
  nameAr: string;
  displayName: string;
  description: string;
  price: number;
  yearlyPrice: number;
  currency: string;
  limits: {
    products: number;
    categories: number;
    brands: number;
    orders: number;
    users: number;
    storage: number;
  };
  features: string[];
  featuresAr: string[];
  isFeatured: boolean;
  sortOrder: number;
  promoLabel?: string;
  promoLabelAr?: string;
}

/** خطط المنصة للصفحة الرئيسية — بدون تسجيل دخول */
export async function getPublicPlansAction(): Promise<ApiResponse<PublicPlan[]>> {
  try {
    const result = await plansApi.getPublic();
    if (!result.success) return { success: false, error: result.error || "تعذر تحميل خطط الأسعار" };
    return { success: true, data: result.data as PublicPlan[] };
  } catch (error) {
    console.error("getPublicPlansAction:", error);
    return { success: false, error: "تعذر تحميل خطط الأسعار" };
  }
}
