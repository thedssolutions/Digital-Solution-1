import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import rateLimit from "express-rate-limit";
import { timingSafeEqual } from "node:crypto";
import AdminUser from "../models/AdminUser.js";
import { requireAdmin } from "../middleware/auth.js";

const router = Router();
const authLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 8,
  standardHeaders: true,
  legacyHeaders: false,
});

function createToken(user) {
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
    throw new Error("Configure a JWT_SECRET with at least 32 characters.");
  }
  return jwt.sign(
    { sub: user._id.toString(), role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: "8h", issuer: "digital-solution-admin" },
  );
}

function safeKeyMatch(candidate, expected) {
  if (!candidate || !expected) return false;
  const left = Buffer.from(String(candidate));
  const right = Buffer.from(String(expected));
  return left.length === right.length && timingSafeEqual(left, right);
}

function validateAccount({ name, email, password }) {
  if (
    typeof name !== "string" ||
    name.trim().length < 2 ||
    name.trim().length > 120
  )
    return "Name must be between 2 and 120 characters.";
  if (
    typeof email !== "string" ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
    email.length > 254
  )
    return "Enter a valid email address.";
  if (
    typeof password !== "string" ||
    password.length < 12 ||
    password.length > 128
  )
    return "Password must be 12 to 128 characters.";
  return "";
}

router.post("/login", authLimit, async (req, res) => {
  const email = String(req.body?.email ?? "")
    .trim()
    .toLowerCase();
  const password = String(req.body?.password ?? "");
  const user = await AdminUser.findOne({ email }).select(
    "+passwordHash name email role active",
  );
  if (
    !user ||
    !user.active ||
    !(await bcrypt.compare(password, user.passwordHash))
  ) {
    return res.status(401).json({ error: "Email or password is incorrect." });
  }
  try {
    return res.json({
      token: createToken(user),
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    return res.status(503).json({ error: error.message });
  }
});

// Admin creation is invite-only. Never allow anonymous public admin signup.
router.post("/register", authLimit, async (req, res) => {
  const issue = validateAccount(req.body ?? {});
  if (issue) return res.status(400).json({ error: issue });
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
    return res
      .status(503)
      .json({ error: "Configure a JWT_SECRET with at least 32 characters." });
  }
  if (
    !safeKeyMatch(req.body?.registrationKey, process.env.ADMIN_REGISTRATION_KEY)
  ) {
    return res
      .status(403)
      .json({ error: "A valid admin invitation key is required." });
  }
  const email = req.body.email.trim().toLowerCase();
  if (await AdminUser.exists({ email }))
    return res
      .status(409)
      .json({ error: "An account with this email already exists." });
  const role = (await AdminUser.countDocuments()) === 0 ? "owner" : "admin";
  const passwordHash = await bcrypt.hash(req.body.password, 12);
  const user = await AdminUser.create({
    name: req.body.name.trim(),
    email,
    passwordHash,
    role,
  });
  try {
    return res.status(201).json({
      token: createToken(user),
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    return res.status(503).json({ error: error.message });
  }
});

router.get("/me", requireAdmin, (req, res) => res.json({ user: req.admin }));

export default router;
