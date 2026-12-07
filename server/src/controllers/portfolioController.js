import PortfolioProject from "../models/PortfolioProject.js";
import { contentController } from "./contentController.js";
export default contentController(PortfolioProject, [
  "title",
  "slug",
  "summary",
  "content",
  "image",
  "client",
  "published",
  "order",
  "updatedAt",
], {
  htmlFields: ["content"],
});
