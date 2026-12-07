import mongoose from "mongoose";

const seoSettingsSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true, default: "global" },
    siteUrl: { type: String, default: "", maxlength: 2000 },
    siteName: { type: String, default: "", maxlength: 160 },
    defaultOgImage: { type: String, default: "", maxlength: 2000 },
    ga4MeasurementId: { type: String, default: "", maxlength: 32 },
    gtmContainerId: { type: String, default: "", maxlength: 32 },
    metaPixelId: { type: String, default: "", maxlength: 32 },
    googleSiteVerification: { type: String, default: "", maxlength: 300 },
    bingSiteVerification: { type: String, default: "", maxlength: 300 },
    customHeadScripts: { type: String, default: "", maxlength: 20000 },
    customBodyStartScripts: { type: String, default: "", maxlength: 20000 },
    customFooterScripts: { type: String, default: "", maxlength: 20000 },
    robotsExtraRules: { type: String, default: "", maxlength: 10000 },
    globalSchemaJson: { type: String, default: "[]" },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: "AdminUser", default: null },
  },
  { timestamps: true, minimize: false },
);

export default mongoose.model("SeoSettings", seoSettingsSchema);
