import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import authRoutes from "./routes/auth.js";
import pageRoutes from "./routes/pages.js";
import serviceRoutes from "./routes/services.js";
import blogRoutes from "./routes/blog.js";
import portfolioRoutes from "./routes/portfolio.js";
import testimonialRoutes from "./routes/testimonials.js";
import AdminUser from "./models/AdminUser.js";
import industryRoutes from "./routes/industries.js";
import { migrateLegacyContent } from "./migrateLegacyContent.js";
import markdownContentRoutes from "./routes/markdownContent.js";
import footerRoutes from "./routes/footer.js";
import pageSectionRoutes from "./routes/pageSections.js";
import siteSettingsRoutes from "./routes/siteSettings.js";
import contactSubmissionRoutes from "./routes/contactSubmissions.js";
import seoRoutes from "./routes/seo.js";

const app = express();
const isProduction = process.env.NODE_ENV === "production";
const defaultOrigins = ["https://www.thedssolution.com"];
if (!isProduction) {
  defaultOrigins.push("https://www.thedssolution.com", "http://localhost:3001");
}
const configuredOrigins = (process.env.ALLOWED_ORIGINS ?? "")
  .split(",")
  .map((value) => value.trim())
  .filter(Boolean);
const origins = [...new Set([...defaultOrigins, ...configuredOrigins])].filter(
  (origin) => !isProduction || !/^https?:\/\/localhost(?::\d+)?$/i.test(origin),
);
app.disable("x-powered-by");
app.use(helmet());
app.use(
  cors({
    origin(origin, done) {
      if (!origin || origins.includes(origin)) return done(null, true);
      return done(new Error("Origin is not allowed by CORS."));
    },
  }),
);
app.use(express.json({ limit: "1mb" }));
app.get("/api/health", (_req, res) =>
  res.json({
    ok: true,
    database:
      mongoose.connection.readyState === 1 ? "connected" : "disconnected",
    cloudinary: Boolean(
      process.env.CLOUDINARY_CLOUD_NAME &&
        process.env.CLOUDINARY_API_KEY &&
        process.env.CLOUDINARY_API_SECRET,
    ),
  }),
);
app.use("/api/auth", authRoutes);
app.use("/api/pages", pageRoutes);
app.use("/api/services", serviceRoutes);
app.use("/api/industries", industryRoutes);
app.use("/api/content", markdownContentRoutes);
app.use("/api/footer", footerRoutes);
app.use("/api/page-sections", pageSectionRoutes);
app.use("/api/site-settings", siteSettingsRoutes);
app.use("/api/blog", blogRoutes);
app.use("/api/portfolio", portfolioRoutes);
app.use("/api/testimonials", testimonialRoutes);
app.use("/api/contact-submissions", contactSubmissionRoutes);
app.use("/api", seoRoutes);
app.use((error, _req, res, _next) => {
  console.error(error.message);
  res.status(error.statusCode || error.status || 500).json({
    error: error.message && error.statusCode < 500
      ? error.message
      : "Request failed.",
  });
});

const port = Number(process.env.PORT ?? 4000);
if (!process.env.MONGODB_URI) throw new Error("MONGODB_URI is required.");
await mongoose.connect(process.env.MONGODB_URI);
if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32)
  throw new Error("JWT_SECRET must be at least 32 characters.");

// On a fresh database, create the initial owner from environment credentials.
if (
  (await AdminUser.countDocuments()) === 0 &&
  process.env.ADMIN_EMAIL &&
  process.env.ADMIN_PASSWORD
) {
  await AdminUser.create({
    name: process.env.ADMIN_NAME || "Site Owner",
    email: process.env.ADMIN_EMAIL.trim().toLowerCase(),
    passwordHash: await bcrypt.hash(process.env.ADMIN_PASSWORD, 12),
    role: "owner",
  });
  console.log("Initial owner account created with a one-way password hash.");
}
await migrateLegacyContent();
app.listen(port, process.env.HOST ?? "0.0.0.0", () =>
  console.log(`CMS API listening on port ${port}`),
);
