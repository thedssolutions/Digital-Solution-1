import { Router } from "express";
import {
  deleteMarkdownContent,
  getPublicContent,
  listAdminContent,
  saveMarkdownContent,
} from "../controllers/markdownContentController.js";
import { requireAdmin } from "../middleware/auth.js";

const router = Router();
const wrap = (handler) => (req, res, next) =>
  Promise.resolve(handler(req, res, next)).catch(next);
router.get("/", wrap(getPublicContent));
router.get("/admin", requireAdmin, wrap(listAdminContent));
router.put("/admin", requireAdmin, wrap(saveMarkdownContent));
router.delete("/admin/:id", requireAdmin, wrap(deleteMarkdownContent));
export default router;
