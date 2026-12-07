import Testimonial from "../models/Testimonial.js";
import { contentController } from "./contentController.js";
export default contentController(Testimonial, [
  "title",
  "slug",
  "quote",
  "author",
  "company",
  "image",
  "published",
  "order",
  "updatedAt",
]);
