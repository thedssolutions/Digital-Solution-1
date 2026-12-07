import { Router } from "express";
import {
  getSiteSettings,
  saveSiteSettings,
} from "../controllers/siteSettingsController.js";
import { requireAdmin } from "../middleware/auth.js";

const router = Router();
const wrap = (handler) => (req, res, next) =>
  Promise.resolve(handler(req, res, next)).catch(next);

router.get("/", wrap(getSiteSettings));
router.put("/", requireAdmin, wrap(saveSiteSettings));

export default router;
