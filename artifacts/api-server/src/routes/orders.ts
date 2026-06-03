import { Router } from "express";
import mongoose, { Schema, type Model } from "mongoose";
import { connectToDatabase } from "../lib/db.js";
import { requireAuth } from "./auth.js";
import { notifyNewOrder } from "./notifications.js";

const router = Router();

// ─── Order Model (inline) ─────────────────────────────────────────────────────
const OrderItemSchema = new Schema({ productId: Schema.Types.ObjectId, name: String, slug: String, image: String, sku: String, price: Number, quantity: Number, subtotal: Number }, { _id: false });
const ShippingAddrSchema = new Schema({ fullName: String, phone: String, street: String, city: String, state: String, country: String, zipCode: String }, { _id: false });
const OrderSchema = new Schema({
  tenantId: Schema.Types.ObjectId, storeId: { type: Schema.Types.ObjectId, required: true }, storeSlug: { type: String, required: true },
  orderNumber: { type: String, required: true, unique: true },
  customerId: Schema.Types.ObjectId, customerName: String, customerEmail: String, customerPhone: String,
  items: [OrderItemSchema], shippingAddress: ShippingAddrSchema,
  subtotal: Number, shippingCost: { type: Number, default: 0 }, total: Number,
  status: { type: String, default: "pending" },
  paymentStatus: { type: String, default: "pending" },
  paymentMethod: String, notes: String,
}, { timestamps: true });

const Order: Model<any> = mongoose.models.Order ?? mongoose.model("Order", OrderSchema);

// ─── Store model ref ──────────────────────────────────────────────────────────
const StoreSchema2 = new Schema({ slug: String, tenantId: Schema.Types.ObjectId }, { strict: false });
const Store: Model<any> = mongoose.models.Store ?? mongoose.model("Store", StoreSchema2);

function isValidId(id: string) {
  return mongoose.Types.ObjectId.isValid(id);
}

// POST /api/orders/:storeSlug — create a new order (storefront webhook) and notify store owner
// Protected by X-Webhook-Secret header. WEBHOOK_SECRET env var must be set; requests with a
// missing or wrong secret are rejected with 401 (fail-closed when the env var is not configured).
router.post("/:storeSlug", async (req: any, res) => {
  try {
    const webhookSecret = process.env["WEBHOOK_SECRET"];
    if (!webhookSecret) {
      return void res.status(503).json({ success: false, error: "Webhook endpoint not configured" });
    }
    const provided = req.headers["x-webhook-secret"];
    if (!provided || provided !== webhookSecret) {
      return void res.status(401).json({ success: false, error: "Unauthorized" });
    }

    const { storeSlug } = req.params;
    const body = req.body;

    if (!body || !body.items || !Array.isArray(body.items) || body.items.length === 0) {
      return void res.status(400).json({ success: false, error: "items are required" });
    }

    await connectToDatabase();

    const store = await Store.findOne({ slug: storeSlug }).lean() as any;
    if (!store) return void res.status(404).json({ success: false, error: "Store not found" });

    // Generate a globally unique order number using timestamp + random suffix to avoid
    // cross-store collisions (orderNumber has a global unique index on the schema).
    const orderNumber = `${storeSlug.toUpperCase().slice(0, 4)}-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;

    const subtotal = body.items.reduce((sum: number, item: any) => sum + (item.subtotal ?? item.price * item.quantity), 0);
    const shippingCost = body.shippingCost ?? 0;
    const total = body.total ?? subtotal + shippingCost;

    const order = await Order.create({
      tenantId: store.tenantId,
      storeId: store._id,
      storeSlug,
      orderNumber,
      customerName: body.customerName || body.shippingAddress?.fullName || "Customer",
      customerEmail: body.customerEmail,
      customerPhone: body.customerPhone,
      items: body.items,
      shippingAddress: body.shippingAddress,
      subtotal,
      shippingCost,
      total,
      status: "pending",
      paymentStatus: body.paymentStatus ?? "pending",
      paymentMethod: body.paymentMethod ?? "cod",
      notes: body.notes,
    });

    await notifyNewOrder(
      storeSlug,
      orderNumber,
      total,
      order.customerName || order.shippingAddress?.fullName || "Customer"
    );

    res.status(201).json({ success: true, data: order });
  } catch (err: any) {
    if (err.code === 11000) {
      return void res.status(409).json({ success: false, error: "Order number collision — please retry" });
    }
    res.status(500).json({ success: false, error: "Failed to create order" });
  }
});

// GET /api/orders/:storeSlug — list store orders (requires auth)
router.get("/:storeSlug", requireAuth, async (req: any, res) => {
  try {
    const { storeSlug } = req.params;
    const { page = "1", limit = "20", status, search } = req.query as any;
    const pageNum = Math.max(1, parseInt(page));
    const limitNum = Math.min(100, parseInt(limit));

    await connectToDatabase();

    const store = await Store.findOne({ slug: storeSlug }).lean() as any;
    if (!store) return void res.status(404).json({ success: false, error: "Store not found" });
    if (req.user.role !== "super_admin" && store.tenantId?.toString() !== req.user.id) {
      return void res.status(403).json({ success: false, error: "Forbidden" });
    }

    const query: any = { storeSlug };
    if (status) query.status = status;
    if (search) query.$or = [{ orderNumber: { $regex: search, $options: "i" } }, { customerName: { $regex: search, $options: "i" } }, { customerEmail: { $regex: search, $options: "i" } }];

    const [orders, total] = await Promise.all([
      Order.find(query).sort({ createdAt: -1 }).skip((pageNum - 1) * limitNum).limit(limitNum).lean(),
      Order.countDocuments(query),
    ]);

    res.json({
      success: true,
      data: { orders, pagination: { page: pageNum, limit: limitNum, total, totalPages: Math.ceil(total / limitNum) } },
    });
  } catch (err: any) {
    res.status(500).json({ success: false, error: "Failed to load orders" });
  }
});

// PATCH /api/orders/:storeSlug/:orderId/status — update order status
router.patch("/:storeSlug/:orderId/status", requireAuth, async (req: any, res) => {
  try {
    const { storeSlug, orderId } = req.params;
    const { status } = req.body;

    if (!isValidId(orderId)) return void res.status(400).json({ success: false, error: "معرف الطلب غير صالح" });

    const VALID_STATUSES = ["pending", "confirmed", "processing", "shipped", "delivered", "cancelled", "refunded"];
    if (!status || !VALID_STATUSES.includes(status)) {
      return void res.status(400).json({ success: false, error: "حالة الطلب غير صالحة" });
    }

    await connectToDatabase();

    const store = await Store.findOne({ slug: storeSlug }).lean() as any;
    if (!store) return void res.status(404).json({ success: false, error: "Store not found" });
    if (req.user.role !== "super_admin" && store.tenantId?.toString() !== req.user.id) {
      return void res.status(403).json({ success: false, error: "Forbidden" });
    }

    const order = await Order.findByIdAndUpdate(
      orderId,
      { $set: { status }, $push: { statusHistory: { status, changedBy: req.user.id, changedAt: new Date() } } },
      { new: true }
    ).lean();

    if (!order) return void res.status(404).json({ success: false, error: "Order not found" });
    res.json({ success: true, data: order, message: "تم تحديث حالة الطلب بنجاح" });
  } catch (err: any) {
    res.status(500).json({ success: false, error: "Failed to update order status" });
  }
});

export default router;
