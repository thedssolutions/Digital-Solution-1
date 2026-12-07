import { Router } from "express";
import {
  getFooter,
  resetFooter,
  saveFooter,
} from "../controllers/footerController.js";
import { requireAdmin } from "../middleware/auth.js";

const router = Router();
const wrap = (handler) => (req, res, next) =>
  Promise.resolve(handler(req, res, next)).catch(next);
router.get("/", wrap(getFooter));
router.get("/admin", requireAdmin, wrap(getFooter));
router.put("/admin", requireAdmin, wrap(saveFooter));
router.delete("/admin", requireAdmin, wrap(resetFooter));
export default router;
