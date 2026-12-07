import mongoose from "mongoose";
const testimonialSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 180 },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    quote: { type: String, default: "", maxlength: 4000 },
    author: { type: String, default: "", maxlength: 180 },
    company: { type: String, default: "", maxlength: 180 },
    image: { type: String, default: "", maxlength: 2000 },
    published: { type: Boolean, default: false },
    order: { type: Number, default: 0 },
  },
  { timestamps: true },
);
export default mongoose.model("Testimonial", testimonialSchema);
