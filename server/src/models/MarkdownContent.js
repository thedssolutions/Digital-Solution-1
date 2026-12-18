import mongoose from "mongoose";

const markdownContentSchema = new mongoose.Schema(
  {
    collection: { type: String, required: true, trim: true, lowercase: true },
    slug: { type: String, required: true, trim: true, lowercase: true },
    title: { type: String, default: "", maxlength: 300 },
    data: { type: mongoose.Schema.Types.Mixed, default: {} },
    body: { type: String, default: "", maxlength: 100000 },
    published: { type: Boolean, default: true },
    order: { type: Number, default: 0 },
  },
  { timestamps: true, minimize: false, suppressReservedKeysWarning: true },
);

markdownContentSchema.index({ collection: 1, slug: 1 }, { unique: true });
export default mongoose.model("MarkdownContent", markdownContentSchema);
