import { Router } from "express";
import mongoose, { Schema, type Model } from "mongoose";
import { connectToDatabase } from "../lib/db.js";
import { requireAuth } from "./auth.js";

const router = Router();

const PushTokenSchema = new Schema({
  userId: { type: String, required: true },
  storeSlug: { type: String, required: true },
  token: { type: String, required: true },
  updatedAt: { type: Date, default: Date.now },
}, { timestamps: true });

PushTokenSchema.index({ userId: 1, storeSlug: 1 }, { unique: true });
PushTokenSchema.index({ storeSlug: 1 });

const PushToken: Model<any> =
  mongoose.models.PushToken ?? mongoose.model("PushToken", PushTokenSchema);

const StoreSchema = new Schema({ slug: String, tenantId: Schema.Types.ObjectId }, { strict: false });
const Store: Model<any> = mongoose.models.Store ?? mongoose.model("Store", StoreSchema);

async function verifyStoreAccess(storeSlug: string, user: any): Promise<boolean> {
  const store = await Store.findOne({ slug: storeSlug }).lean() as any;
  if (!store) return false;
  if (user.role === "super_admin") return true;
  return store.tenantId?.toString() === user.id;
}

async function sendExpoNotification(tokens: string[], title: string, body: string, data: Record<string, any> = {}): Promise<void> {
  if (tokens.length === 0) return;
  const messages = tokens.map((to) => ({
    to,
    sound: "default",
    title,
    body,
    data,
    channelId: "orders",
  }));

  try {
    await fetch("https://exp.host/--/api/v2/push/send", {
      method: "POST",
      headers: {
        "Accept": "application/json",
        "Accept-Encoding": "gzip, deflate",
        "Content-Type": "application/json",
      },
      body: JSON.stringify(messages),
    });
  } catch (err) {
    console.error("[notifications] Failed to send push notification:", err);
  }
}

// POST /api/notifications/push-token — register device push token
// Requires auth + store ownership: only the store owner can subscribe to that store's notifications
router.post("/push-token", requireAuth, async (req: any, res) => {
  try {
    const { token, storeSlug } = req.body;
    if (!token || !storeSlug) {
      return void res.status(400).json({ success: false, error: "token and storeSlug are required" });
    }

    await connectToDatabase();

    const hasAccess = await verifyStoreAccess(storeSlug, req.user);
    if (!hasAccess) {
      return void res.status(403).json({ success: false, error: "Forbidden" });
    }

    await PushToken.findOneAndUpdate(
      { userId: req.user.id, storeSlug },
      { userId: req.user.id, storeSlug, token, updatedAt: new Date() },
      { upsert: true, new: true }
    );

    res.json({ success: true });
  } catch (err: any) {
    res.status(500).json({ success: false, error: "Failed to save push token" });
  }
});

// DELETE /api/notifications/push-token — unregister on logout
// Safe: always scoped to req.user.id, so a user can only remove their own tokens
router.delete("/push-token", requireAuth, async (req: any, res) => {
  try {
    const { storeSlug } = req.body;
    await connectToDatabase();
    if (storeSlug) {
      await PushToken.deleteOne({ userId: req.user.id, storeSlug });
    } else {
      await PushToken.deleteMany({ userId: req.user.id });
    }
    res.json({ success: true });
  } catch {
    res.status(500).json({ success: false, error: "Failed to remove push token" });
  }
});

// notifyNewOrder — internal helper called by orders.ts when a new order is created
export async function notifyNewOrder(storeSlug: string, orderNumber: string, total: number, customerName: string) {
  try {
    await connectToDatabase();
    const tokenDocs = await PushToken.find({ storeSlug }).lean() as any[];
    const tokens = tokenDocs.map((t: any) => t.token).filter(Boolean);
    if (tokens.length === 0) return;

    const formattedTotal = new Intl.NumberFormat("en-US", { style: "currency", currency: "EGP", minimumFractionDigits: 0 }).format(total);
    await sendExpoNotification(
      tokens,
      "New Order Received!",
      `Order #${orderNumber} from ${customerName} — ${formattedTotal}`,
      { screen: "orders", storeSlug }
    );
  } catch (err) {
    console.error("[notifications] notifyNewOrder error:", err);
  }
}

// POST /api/notifications/new-order/:storeSlug — manually trigger a notification (store owner only)
router.post("/new-order/:storeSlug", requireAuth, async (req: any, res) => {
  try {
    const { storeSlug } = req.params;
    const { orderNumber, total, customerName } = req.body;

    if (!orderNumber || total === undefined || !customerName) {
      return void res.status(400).json({ success: false, error: "orderNumber, total, and customerName are required" });
    }

    await connectToDatabase();

    const hasAccess = await verifyStoreAccess(storeSlug, req.user);
    if (!hasAccess) {
      return void res.status(403).json({ success: false, error: "Forbidden" });
    }

    await notifyNewOrder(storeSlug, orderNumber, total, customerName);
    res.json({ success: true, message: "Notification sent" });
  } catch (err: any) {
    res.status(500).json({ success: false, error: "Failed to send notification" });
  }
});

export default router;
