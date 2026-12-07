import mongoose from "mongoose";
const serviceSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 180 },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    category: { type: String, default: "", maxlength: 120 },
    icon: { type: String, default: "", maxlength: 40 },
    summary: { type: String, default: "", maxlength: 1000 },
    capabilities: { type: [String], default: [] },
    content: { type: String, default: "", maxlength: 120000 },
    image: { type: String, default: "", maxlength: 2000 },
    price: { type: String, default: "", maxlength: 120 },
    isCategoryOverview: { type: Boolean, default: false },
    published: { type: Boolean, default: false },
    order: { type: Number, default: 0 },
  },
  { timestamps: true },
);
export default mongoose.model("Service", serviceSchema);
