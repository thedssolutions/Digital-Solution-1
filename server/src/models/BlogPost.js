import mongoose from "mongoose";
const blogPostSchema = new mongoose.Schema(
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
    content: { type: String, default: "", maxlength: 100000 },
    image: { type: String, default: "", maxlength: 2000 },
    author: { type: String, default: "", maxlength: 120 },
    data: { type: mongoose.Schema.Types.Mixed, default: {} },
    published: { type: Boolean, default: false },
    order: { type: Number, default: 0 },
  },
  { timestamps: true },
);
export default mongoose.model("BlogPost", blogPostSchema);
