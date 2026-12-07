import jwt from "jsonwebtoken";
import AdminUser from "../models/AdminUser.js";

export async function requireAdmin(req, res, next) {
  const token = req.headers.authorization?.replace(/^Bearer\s+/i, "");
  if (!token) return res.status(401).json({ error: "Sign in to continue." });
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const user = await AdminUser.findById(payload.sub)
      .select("name email role active")
      .lean();
    if (!user?.active)
      return res.status(401).json({ error: "This admin account is inactive." });
    req.admin = user;
    return next();
  } catch {
    return res.status(401).json({ error: "Session expired. Sign in again." });
  }
}
