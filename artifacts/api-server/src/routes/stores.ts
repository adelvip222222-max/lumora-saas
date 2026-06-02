import { Router } from "express";
import mongoose, { Schema, type Model } from "mongoose";
import { connectToDatabase } from "../lib/db.js";
import { requireAuth } from "./auth.js";

const router = Router();

// ─── Store Model (inline) ─────────────────────────────────────────────────────
const StoreSchema = new Schema({
  tenantId: { type: Schema.Types.ObjectId, ref: "Tenant" },
  slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
  name: { type: String, required: true, trim: true },
  nameEn: String, description: String, shortBio: String,
  logo: String, logoPublicId: String, coverImage: String, coverPublicId: String,
  email: String, phone: String, address: String,
  settings: {
    currency: { type: String, default: "SAR" },
    language: { type: String, default: "ar" },
    timezone: { type: String, default: "Asia/Riyadh" },
    dateFormat: { type: String, default: "DD/MM/YYYY" },
    storeTemplate: { type: String, default: "modern" },
    theme: {
      primaryColor: { type: String, default: "#14b8a6" },
      secondaryColor: { type: String, default: "#f97316" },
    },
  },
  seo: { title: String, description: String, keywords: [String] },
  statistics: {
    totalProducts: { type: Number, default: 0 },
    totalOrders: { type: Number, default: 0 },
    totalRevenue: { type: Number, default: 0 },
    totalCustomers: { type: Number, default: 0 },
  },
  isActive: { type: Boolean, default: true },
  isDeleted: { type: Boolean, default: false },
}, { timestamps: true });

const Store: Model<any> = mongoose.models.Store ?? mongoose.model("Store", StoreSchema);

// ─── User model ref ───────────────────────────────────────────────────────────
const UserSchema2 = new Schema({ stores: [{ slug: String, name: String, permissions: [String], isManager: Boolean }] }, { strict: false });
const UserModel: Model<any> = mongoose.models.User ?? mongoose.model("User", UserSchema2);

function slugify(text: string) {
  return text.toLowerCase().trim().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "").replace(/-+/g, "-").slice(0, 50);
}

// GET /api/stores/me — list current user's stores
router.get("/me", requireAuth, async (req: any, res) => {
  try {
    await connectToDatabase();
    const userId = req.user.id;

    let stores;
    if (req.user.role === "super_admin") {
      stores = await Store.find({ isDeleted: false }).sort({ createdAt: -1 }).lean();
    } else {
      stores = await Store.find({ tenantId: new mongoose.Types.ObjectId(userId), isDeleted: false }).sort({ createdAt: -1 }).lean();
    }

    res.json({ success: true, data: stores });
  } catch (err: any) {
    res.status(500).json({ success: false, error: "Failed to load stores" });
  }
});

// GET /api/stores/:slug — get store by slug (public + auth)
router.get("/:slug", async (req, res) => {
  try {
    await connectToDatabase();
    const store = await Store.findOne({ slug: req.params.slug, isDeleted: false }).lean();
    if (!store) return void res.status(404).json({ success: false, error: "Store not found" });
    res.json({ success: true, data: store });
  } catch (err: any) {
    res.status(500).json({ success: false, error: "Failed to load store" });
  }
});

// POST /api/stores — create store
router.post("/", requireAuth, async (req: any, res) => {
  try {
    const { name, slug: rawSlug, description, email, phone, currency } = req.body;
    if (!name) return void res.status(400).json({ success: false, error: "اسم المتجر مطلوب" });

    await connectToDatabase();

    const slug = rawSlug ? slugify(rawSlug) : slugify(name) + "-" + Date.now().toString(36).slice(-4);
    const existing = await Store.findOne({ slug }).lean();
    if (existing) return void res.status(409).json({ success: false, error: "هذا الاسم المختصر مستخدم مسبقاً" });

    const store = await Store.create({
      tenantId: new mongoose.Types.ObjectId(req.user.id),
      slug, name, description, email: email || req.user.email, phone,
      settings: { currency: currency || "SAR" },
      isActive: true,
    });

    // Update user's store list
    await UserModel.findByIdAndUpdate(req.user.id, {
      $push: { stores: { slug: store.slug, name: store.name, permissions: [], isManager: true } }
    });

    res.status(201).json({ success: true, data: store });
  } catch (err: any) {
    res.status(500).json({ success: false, error: "Failed to create store" });
  }
});

// PATCH /api/stores/:slug — update store settings
router.patch("/:slug", requireAuth, async (req: any, res) => {
  try {
    await connectToDatabase();
    const store = await Store.findOne({ slug: req.params.slug, isDeleted: false }).lean() as any;
    if (!store) return void res.status(404).json({ success: false, error: "Store not found" });
    if (req.user.role !== "super_admin" && store.tenantId?.toString() !== req.user.id) {
      return void res.status(403).json({ success: false, error: "Forbidden" });
    }

    const allowedFields = ["name", "nameEn", "description", "shortBio", "email", "phone", "address", "logo", "coverImage", "settings", "seo", "isActive"];
    const update: any = {};
    for (const key of allowedFields) {
      if (req.body[key] !== undefined) update[key] = req.body[key];
    }

    // Handle storeTemplate separately
    if (req.body.storeTemplate) {
      update["settings.storeTemplate"] = req.body.storeTemplate;
    }

    const updated = await Store.findByIdAndUpdate(store._id, { $set: update }, { new: true }).lean();
    res.json({ success: true, data: updated });
  } catch (err: any) {
    res.status(500).json({ success: false, error: "Failed to update store" });
  }
});

export default router;
