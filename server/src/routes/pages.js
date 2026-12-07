import { Router } from "express";
import {
  deletePage,
  getPublishedPage,
  listAdminPages,
  savePage,
} from "../controllers/pagesController.js";
import { requireAdmin } from "../middleware/auth.js";
import rateLimit from "express-rate-limit";
import {
  parsePageImageUpload,
  uploadPageImage,
} from "../controllers/pageMediaController.js";

const router = Router();
const wrap = (handler) => (req, res, next) =>
  Promise.resolve(handler(req, res, next)).catch(next);
const imageUploadLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: true,
  legacyHeaders: false,
});
router.post(
  "/admin/images",
  requireAdmin,
  imageUploadLimit,
  parsePageImageUpload,
  wrap(uploadPageImage),
);
router.get("/", wrap(getPublishedPage));
router.get("/admin", requireAdmin, wrap(listAdminPages));
router.put("/admin", requireAdmin, wrap(savePage));
router.delete("/admin/:id", requireAdmin, wrap(deletePage));
export default router;
