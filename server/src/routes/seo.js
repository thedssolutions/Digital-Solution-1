import { Router } from "express";
import rateLimit from "express-rate-limit";
import { requireAdmin } from "../middleware/auth.js";
import {
  createAdminSeoPage,
  deleteAdminSeoPage,
  getAdminSeoSettings,
  getPublicPageSeo,
  getPublicSeoSettings,
  getRendererSettings,
  getSitemapData,
  listAdminSeoPages,
  revalidateAdminSeo,
  saveAdminSeoSettings,
  updateAdminSeoPage,
} from "../controllers/seoController.js";

const router = Router();
const admin = Router();
const wrap = (handler) => (req, res, next) =>
  Promise.resolve(handler(req, res, next)).catch(next);
const adminLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 120,
  standardHeaders: true,
  legacyHeaders: false,
});

router.get("/seo/settings", wrap(getPublicSeoSettings));
router.get("/seo/page", wrap(getPublicPageSeo));
router.get("/seo/sitemap", wrap(getSitemapData));
router.get("/internal/seo/render-settings", wrap(getRendererSettings));

admin.use(requireAdmin, adminLimit);
admin.get("/settings", wrap(getAdminSeoSettings));
admin.put("/settings", wrap(saveAdminSeoSettings));
admin.get("/pages", wrap(listAdminSeoPages));
admin.post("/pages", wrap(createAdminSeoPage));
admin.put("/pages/:id", wrap(updateAdminSeoPage));
admin.delete("/pages/:id", wrap(deleteAdminSeoPage));
admin.post("/revalidate", wrap(revalidateAdminSeo));
router.use("/admin/seo", admin);

export default router;
