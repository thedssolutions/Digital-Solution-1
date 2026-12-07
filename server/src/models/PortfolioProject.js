import mongoose from "mongoose";
const portfolioProjectSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 180 },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    summary: { type: String, default: "", maxlength: 1000 },
    content: { type: String, default: "", maxlength: 30000 },
    image: { type: String, default: "", maxlength: 2000 },
    client: { type: String, default: "", maxlength: 180 },
    published: { type: Boolean, default: false },
    order: { type: Number, default: 0 },
  },
  { timestamps: true },
);
export default mongoose.model("PortfolioProject", portfolioProjectSchema);
