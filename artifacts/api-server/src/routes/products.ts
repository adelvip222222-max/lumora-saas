import { Router } from "express";
import mongoose, { Schema, type Model } from "mongoose";
import { connectToDatabase } from "../lib/db.js";

const router = Router();

// ─── Product Model (inline minimal) ──────────────────────────────────────────
const ProductImageSchema = new Schema({ url: String, publicId: String, alt: String, isPrimary: Boolean }, { _id: false });
const ProductSchema = new Schema({
  tenantId: Schema.Types.ObjectId, storeId: { type: Schema.Types.ObjectId, required: true },
  storeSlug: { type: String, required: true, index: true },
  name: { type: String, required: true }, slug: { type: String, required: true },
  description: String, category: String, brand: String,
  sellingPrice: { type: Number, required: true }, discountPrice: Number, costPrice: Number,
  sku: String, stockQuantity: { type: Number, default: 0 },
  images: [ProductImageSchema], isActive: { type: Boolean, default: true },
  isFeatured: { type: Boolean, default: false }, viewCount: { type: Number, default: 0 },
  isDeleted: { type: Boolean, default: false },
  tags: [String], unit: String,
}, { timestamps: true });

const Product: Model<any> = mongoose.models.Product ?? mongoose.model("Product", ProductSchema);

// ─── Store model ref ──────────────────────────────────────────────────────────
const StoreSchema2 = new Schema({ slug: String, tenantId: Schema.Types.ObjectId }, { strict: false });
const Store: Model<any> = mongoose.models.Store ?? mongoose.model("Store", StoreSchema2);

// GET /api/products/:storeSlug — list store products (public)
router.get("/:storeSlug", async (req, res) => {
  try {
    const { storeSlug } = req.params;
    const { page = "1", limit = "16", search, categoryId, featured, isActive } = req.query as any;

    const pageNum = Math.max(1, parseInt(page));
    const limitNum = Math.min(100, parseInt(limit));

    await connectToDatabase();

    const query: any = { storeSlug, isDeleted: { $ne: true } };
    if (search) query.$or = [{ name: { $regex: search, $options: "i" } }, { sku: { $regex: search, $options: "i" } }];
    if (categoryId) query.category = categoryId;
    if (featured === "true") query.isFeatured = true;
    if (isActive !== undefined) query.isActive = isActive === "true";
    else query.isActive = true;

    const [products, total] = await Promise.all([
      Product.find(query).sort({ isFeatured: -1, createdAt: -1 }).skip((pageNum - 1) * limitNum).limit(limitNum).lean(),
      Product.countDocuments(query),
    ]);

    res.json({
      success: true,
      data: { products, pagination: { page: pageNum, limit: limitNum, total, totalPages: Math.ceil(total / limitNum) } },
    });
  } catch (err: any) {
    res.status(500).json({ success: false, error: "Failed to load products" });
  }
});

// GET /api/products/:storeSlug/slug/:slug — get product by slug (public)
router.get("/:storeSlug/slug/:slug", async (req, res) => {
  try {
    await connectToDatabase();
    const product = await Product.findOne({ storeSlug: req.params.storeSlug, slug: req.params.slug, isDeleted: { $ne: true } }).lean();
    if (!product) return void res.status(404).json({ success: false, error: "Product not found" });
    // increment view count
    Product.findByIdAndUpdate((product as any)._id, { $inc: { viewCount: 1 } }).exec().catch(() => {});
    res.json({ success: true, data: product });
  } catch (err: any) {
    res.status(500).json({ success: false, error: "Failed to load product" });
  }
});

export default router;
