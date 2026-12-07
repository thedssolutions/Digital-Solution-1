import Service from "../models/Service.js";
import { contentController } from "./contentController.js";
export default contentController(Service, [
  "title",
  "slug",
  "category",
  "icon",
  "summary",
  "capabilities",
  "content",
  "image",
  "price",
  "isCategoryOverview",
  "published",
  "order",
  "updatedAt",
], {
  htmlFields: ["content"],
});
