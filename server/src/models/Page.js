import mongoose from "mongoose";

const blockSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: ["heading", "text", "button", "image", "html"],
      required: true,
    },
    text: { type: String, default: "" },
    level: { type: Number, min: 1, max: 3, default: 2 },
    url: { type: String, default: "" },
    alt: { type: String, default: "" },
    title: { type: String, default: "" },
  },
  { _id: false },
);

const contentEditSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, maxlength: 100 },
    type: { type: String, enum: ["text", "link"], required: true },
    text: { type: String, default: "", maxlength: 20000 },
    href: { type: String, default: "", maxlength: 2000 },
    linkText: { type: String, default: "", maxlength: 1000 },
  },
  { _id: false },
);

const imageAltSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, maxlength: 100 },
    src: { type: String, required: true, maxlength: 2000 },
    alt: { type: String, default: "", maxlength: 500 },
    title: { type: String, default: "", maxlength: 300 },
  },
  { _id: false },
);

const pageSchema = new mongoose.Schema(
  {
    path: { type: String, required: true, unique: true, index: true },
    label: { type: String, required: true },
    published: { type: Boolean, default: true },
    title: { type: String, default: "" },
    description: { type: String, default: "" },
    keywords: { type: String, default: "" },
    focusKeyword: { type: String, default: "", maxlength: 200 },
    canonicalUrl: { type: String, default: "" },
    ogTitle: { type: String, default: "" },
    ogDescription: { type: String, default: "" },
    blocks: { type: [blockSchema], default: [] },
    contentEdits: { type: [contentEditSchema], default: [] },
    imageAlts: { type: [imageAltSchema], default: [] },
  },
  { timestamps: true, minimize: false },
);

export default mongoose.model("Page", pageSchema);
