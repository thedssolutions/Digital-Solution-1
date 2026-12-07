import mongoose from "mongoose";

const pageSeoSchema = new mongoose.Schema(
  {
    path: { type: String, required: true, unique: true, trim: true, maxlength: 500 },
    label: { type: String, default: "", trim: true, maxlength: 160 },
    metaTitle: { type: String, default: "", maxlength: 300 },
    metaDescription: { type: String, default: "", maxlength: 1000 },
    canonicalUrl: { type: String, default: "", maxlength: 2000 },
    ogTitle: { type: String, default: "", maxlength: 300 },
    ogDescription: { type: String, default: "", maxlength: 1000 },
    ogImage: { type: String, default: "", maxlength: 2000 },
    noindex: { type: Boolean, default: false },
    includeInSitemap: { type: Boolean, default: true },
    lastmod: { type: Date, default: null },
    changefreq: {
      type: String,
      enum: ["always", "hourly", "daily", "weekly", "monthly", "yearly", "never"],
      default: "monthly",
    },
    priority: { type: Number, min: 0, max: 1, default: 0.5 },
    schemaJson: { type: String, default: "[]" },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: "AdminUser", default: null },
  },
  { timestamps: true, minimize: false },
);

export default mongoose.model("PageSeo", pageSeoSchema);
