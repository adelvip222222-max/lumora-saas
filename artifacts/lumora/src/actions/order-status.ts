// src/actions/order-status.ts
// ✅ يستدعي Express API بدلاً من MongoDB مباشرة في المتصفح
import { ordersApi } from "@/lib/api-client";

export async function updateOrderStatus(
  storeSlug: string,
  orderId: string,
  status: string
) {
  if (!storeSlug) return { success: false, error: "معرف المتجر مفقود" };
  if (!orderId) return { success: false, error: "معرف الطلب مفقود" };
  if (!status) return { success: false, error: "الحالة الجديدة مفقودة" };

  if (!/^[0-9a-fA-F]{24}$/.test(orderId)) {
    return { success: false, error: "صيغة معرف الطلب غير صالحة" };
  }

  return ordersApi.updateStatus(storeSlug, orderId, status);
}
