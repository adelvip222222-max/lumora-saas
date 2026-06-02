import { Router } from "express";
import mongoose, { Schema, type Model } from "mongoose";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { connectToDatabase } from "../lib/db.js";

const router = Router();
let JWT_SECRET = process.env.NEXTAUTH_SECRET || process.env.JWT_SECRET;
if (!JWT_SECRET) {
  if (process.env.NODE_ENV === "production") {
    console.error("[auth] FATAL: JWT secret not configured. Set NEXTAUTH_SECRET or JWT_SECRET env var.");
    process.exit(1);
  }
  // Development: generate a per-process random secret (tokens won't survive restarts, which is fine for dev)
  const { randomBytes } = await import("crypto");
  JWT_SECRET = randomBytes(32).toString("hex");
  console.warn("[auth] WARNING: JWT secret not configured — using ephemeral dev secret. Set NEXTAUTH_SECRET for persistence.");
}
const JWT_EXPIRES = "7d";

// ─── User Model (minimal inline) ─────────────────────────────────────────────
const UserSchema = new Schema({
  tenantId: Schema.Types.ObjectId,
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, select: false },
  image: String,
  role: { type: String, default: "tenant_admin" },
  emailVerified: Date,
  phone: String,
  isActive: { type: Boolean, default: true },
  loginAttempts: { type: Number, default: 0 },
  lockUntil: Date,
  stores: [{ slug: String, name: String, permissions: [String], isManager: Boolean }],
}, { timestamps: true });

const User: Model<any> = mongoose.models.User ?? mongoose.model("User", UserSchema);

// ─── Tenant Model (minimal inline) ───────────────────────────────────────────
const TenantSchema = new Schema({
  slug: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, select: false },
  role: { type: String, default: "tenant_admin" },
  isActive: { type: Boolean, default: true },
}, { timestamps: true });

const Tenant: Model<any> = mongoose.models.Tenant ?? mongoose.model("Tenant", TenantSchema);

function signToken(payload: object) {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES });
}

function verifyToken(token: string) {
  return jwt.verify(token, JWT_SECRET) as any;
}

function extractToken(req: any): string | null {
  const auth = req.headers.authorization;
  if (auth?.startsWith("Bearer ")) return auth.slice(7);
  const cookie = req.headers.cookie;
  if (cookie) {
    const match = cookie.match(/next-auth\.session-token=([^;]+)/);
    if (match) return decodeURIComponent(match[1]);
    const match2 = cookie.match(/auth_token=([^;]+)/);
    if (match2) return decodeURIComponent(match2[1]);
  }
  return null;
}

// GET /api/auth/session — NextAuth-compatible session endpoint
router.get("/session", async (req, res) => {
  try {
    const token = extractToken(req);
    if (!token) return void res.json(null);

    const decoded = verifyToken(token);
    if (!decoded) return void res.json(null);

    await connectToDatabase();
    const user = await User.findById(decoded.id).select("-password").lean() as any;
    if (!user || !user.isActive) return void res.json(null);

    res.json({
      user: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        image: user.image,
        role: user.role,
        tenantId: user.tenantId?.toString(),
        stores: user.stores || [],
      },
      expires: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
    });
  } catch {
    res.json(null);
  }
});

// POST /api/auth/login — email + password login
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return void res.status(400).json({ success: false, error: "البريد الإلكتروني وكلمة المرور مطلوبان" });

    await connectToDatabase();

    const user = await User.findOne({ email: email.toLowerCase() }).select("+password").lean() as any;
    if (!user) return void res.status(401).json({ success: false, error: "البريد الإلكتروني أو كلمة المرور غير صحيحة" });
    if (!user.isActive) return void res.status(403).json({ success: false, error: "الحساب معطّل" });

    const passwordMatch = await bcrypt.compare(password, user.password || "");
    if (!passwordMatch) return void res.status(401).json({ success: false, error: "البريد الإلكتروني أو كلمة المرور غير صحيحة" });

    const token = signToken({ id: user._id.toString(), email: user.email, role: user.role });

    res.json({
      success: true,
      token,
      user: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        image: user.image,
        role: user.role,
        tenantId: user.tenantId?.toString(),
        stores: user.stores || [],
      },
    });
  } catch (err: any) {
    res.status(500).json({ success: false, error: "خطأ في الخادم" });
  }
});

// POST /api/auth/register — new tenant registration
router.post("/register", async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) return void res.status(400).json({ success: false, error: "جميع الحقول مطلوبة" });
    if (password.length < 8) return void res.status(400).json({ success: false, error: "كلمة المرور يجب أن تكون 8 أحرف على الأقل" });

    await connectToDatabase();
    const existing = await User.findOne({ email: email.toLowerCase() }).lean();
    if (existing) return void res.status(409).json({ success: false, error: "البريد الإلكتروني مسجّل مسبقاً" });

    const hashedPassword = await bcrypt.hash(password, 12);
    const slug = email.toLowerCase().replace(/[^a-z0-9]/g, "-").replace(/-+/g, "-").slice(0, 30) + "-" + Date.now().toString(36);

    const user = await User.create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      password: hashedPassword,
      role: "tenant_admin",
      isActive: true,
    });

    const token = signToken({ id: user._id.toString(), email: user.email, role: user.role });

    res.status(201).json({
      success: true,
      token,
      user: { id: user._id.toString(), name: user.name, email: user.email, role: user.role },
    });
  } catch (err: any) {
    res.status(500).json({ success: false, error: "خطأ في الخادم" });
  }
});

// GET /api/auth/providers — NextAuth compat
router.get("/providers", (_req, res) => {
  res.json({ credentials: { id: "credentials", name: "Credentials", type: "credentials", signinUrl: "/api/auth/login" } });
});

// POST /api/auth/signout
router.post("/signout", (_req, res) => {
  res.clearCookie("auth_token");
  res.json({ success: true });
});

// Middleware to verify JWT
export function requireAuth(req: any, res: any, next: any) {
  try {
    const token = extractToken(req);
    if (!token) return void res.status(401).json({ success: false, error: "Unauthorized" });
    req.user = verifyToken(token);
    next();
  } catch {
    res.status(401).json({ success: false, error: "Invalid or expired token" });
  }
}

export default router;
