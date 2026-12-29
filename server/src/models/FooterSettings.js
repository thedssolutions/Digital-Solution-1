import mongoose from "mongoose";

const linkSchema = new mongoose.Schema(
  {
    name: { type: String, trim: true, maxlength: 120, default: "" },
    url: { type: String, trim: true, maxlength: 1000, default: "" },
  },
  { _id: false },
);
const footerSettingsSchema = new mongoose.Schema(
  {
    key: { type: String, default: "site-footer", unique: true },
    brandName: { type: String, default: "Digital Solution", maxlength: 120 },
    tagline: { type: String, default: "", maxlength: 500 },
    description: { type: String, default: "", maxlength: 2000 },
    email: { type: String, default: "", maxlength: 180 },
    phone: { type: String, default: "", maxlength: 80 },
    secondaryEmail: { type: String, default: "", maxlength: 180 },
    secondaryPhone: { type: String, default: "", maxlength: 80 },
    tertiaryPhone: { type: String, default: "", maxlength: 80 },
    address: { type: String, default: "", maxlength: 1000 },
    city: { type: String, default: "", maxlength: 120 },
    region: { type: String, default: "", maxlength: 120 },
    country: { type: String, default: "", maxlength: 120 },
    hours: { type: String, default: "", maxlength: 500 },
    ctaTitle: { type: String, default: "", maxlength: 300 },
    ctaText: { type: String, default: "", maxlength: 1000 },
    ctaButtonLabel: { type: String, default: "", maxlength: 120 },
    ctaButtonUrl: { type: String, default: "/contact", maxlength: 1000 },
    exploreLinks: { type: [linkSchema], default: [] },
    serviceLinks: { type: [linkSchema], default: [] },
    legalLinks: { type: [linkSchema], default: [] },
    socialLinks: { type: [linkSchema], default: [] },
    socialLinksConfigured: { type: Boolean, default: false },
  },
  { timestamps: true, minimize: false },
);

export default mongoose.model("FooterSettings", footerSettingsSchema);
