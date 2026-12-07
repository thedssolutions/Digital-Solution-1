import Industry from "../models/Industry.js";
import { contentController } from "./contentController.js";

export default contentController(Industry, [
  "title",
  "slug",
  "category",
  "icon",
  "number",
  "summary",
  "challenge",
  "channels",
  "samplePlan",
  "published",
  "order",
  "updatedAt",
]);
