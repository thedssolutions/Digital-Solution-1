import mongoose from "mongoose";

const industrySchema = new mongoose.Schema(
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
    number: { type: String, default: "", maxlength: 8 },
    summary: { type: String, default: "", maxlength: 1000 },
    challenge: { type: String, default: "", maxlength: 3000 },
    channels: { type: [String], default: [] },
    samplePlan: { type: String, default: "", maxlength: 3000 },
    published: { type: Boolean, default: false },
    order: { type: Number, default: 0 },
  },
  { timestamps: true },
);

export default mongoose.model("Industry", industrySchema);
