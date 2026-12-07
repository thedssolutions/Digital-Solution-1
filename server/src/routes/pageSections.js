import { Router } from "express";
import {
  createPageSection,
  deletePageSection,
  listPageSections,
  updatePageSection,
} from "../controllers/pageSectionController.js";
import { requireAdmin } from "../middleware/auth.js";

const router = Router();
const wrap = (handler) => (req, res, next) =>
  Promise.resolve(handler(req, res, next)).catch(next);
router.get("/admin", requireAdmin, wrap(listPageSections));
router.get("/:page", wrap(listPageSections));
router.post("/admin", requireAdmin, wrap(createPageSection));
router.put("/admin/:id", requireAdmin, wrap(updatePageSection));
router.delete("/admin/:id", requireAdmin, wrap(deletePageSection));
export default router;
