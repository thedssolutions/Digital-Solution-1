import mongoose from "mongoose";

const pageSectionSchema = new mongoose.Schema(
  {
    page: {
      type: String,
      enum: ["home", "about", "pricing", "smm", "founder", "legal"],
      required: true,
      index: true,
    },
    sectionKey: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      maxlength: 100,
    },
    title: { type: String, required: true, trim: true, maxlength: 240 },
    data: { type: mongoose.Schema.Types.Mixed, default: {} },
    published: { type: Boolean, default: true },
    order: { type: Number, default: 0 },
  },
  { timestamps: true, minimize: false },
);

pageSectionSchema.index({ page: 1, sectionKey: 1 }, { unique: true });
export default mongoose.model("PageSection", pageSectionSchema);
