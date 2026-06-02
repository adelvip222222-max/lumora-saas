import { Router } from "express";
import mongoose, { Schema, type Model } from "mongoose";
import { connectToDatabase } from "../lib/db.js";

const router = Router();

// ─── Plan Model (inline) ──────────────────────────────────────────────────────
const PlanLimitsSchema = new Schema({ products: Number, categories: Number, brands: Number, orders: Number, users: Number, storage: Number }, { _id: false });
const PlanSchema = new Schema({
  name: { type: String, required: true, unique: true },
  nameAr: String, displayName: String, description: String,
  price: Number, yearlyPrice: Number, currency: { type: String, default: "USD" },
  limits: PlanLimitsSchema, features: [String], featuresAr: [String],
  isActive: { type: Boolean, default: true }, isFeatured: { type: Boolean, default: false },
  sortOrder: { type: Number, default: 0 },
  promoLabel: String, promoLabelAr: String,
}, { timestamps: true });

const Plan: Model<any> = mongoose.models.Plan ?? mongoose.model("Plan", PlanSchema);

const DEFAULT_PLANS = [
  { name: "free", nameAr: "مجاني", displayName: "Free", description: "للمبتدئين والمتاجر الصغيرة", price: 0, yearlyPrice: 0, currency: "SAR", limits: { products: 20, categories: 5, brands: 3, orders: 50, users: 2, storage: 100 }, features: ["20 منتج", "5 فئات", "دعم بريد إلكتروني"], featuresAr: ["20 منتج", "5 فئات", "دعم بريد إلكتروني"], isActive: true, isFeatured: false, sortOrder: 0 },
  { name: "basic", nameAr: "أساسي", displayName: "Basic", description: "للمتاجر المتنامية", price: 49, yearlyPrice: 470, currency: "SAR", limits: { products: 200, categories: 20, brands: 10, orders: 500, users: 5, storage: 1000 }, features: ["200 منتج", "20 فئة", "دعم أولوية", "تقارير أساسية"], featuresAr: ["200 منتج", "20 فئة", "دعم أولوية", "تقارير أساسية"], isActive: true, isFeatured: true, sortOrder: 1 },
  { name: "pro", nameAr: "احترافي", displayName: "Pro", description: "للمتاجر الكبيرة والمؤسسات", price: 149, yearlyPrice: 1430, currency: "SAR", limits: { products: -1, categories: -1, brands: -1, orders: -1, users: -1, storage: -1 }, features: ["منتجات غير محدودة", "تقارير متقدمة", "API access", "دعم VIP"], featuresAr: ["منتجات غير محدودة", "تقارير متقدمة", "وصول API", "دعم VIP"], isActive: true, isFeatured: false, sortOrder: 2 },
];

async function ensureDefaultPlans() {
  for (const plan of DEFAULT_PLANS) {
    await Plan.findOneAndUpdate({ name: plan.name }, { $setOnInsert: plan }, { upsert: true });
  }
}

// GET /api/plans — public plans list
router.get("/", async (_req, res) => {
  try {
    await connectToDatabase();
    await ensureDefaultPlans();
    const plans = await Plan.find({ isActive: true }).sort({ sortOrder: 1, price: 1 }).lean();
    res.json({ success: true, data: plans });
  } catch (err: any) {
    res.status(500).json({ success: false, error: "Failed to load plans" });
  }
});

export default router;
