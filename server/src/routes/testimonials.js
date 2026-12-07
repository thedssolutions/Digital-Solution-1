import { Router } from "express";
import controller from "../controllers/testimonialsController.js";
import { requireAdmin } from "../middleware/auth.js";
const router = Router();
const wrap = (handler) => (req, res, next) =>
  Promise.resolve(handler(req, res, next)).catch(next);
router.get("/", wrap(controller.list));
router.get("/admin", requireAdmin, wrap(controller.list));
router.post("/", requireAdmin, wrap(controller.save));
router.put("/:id", requireAdmin, wrap(controller.save));
router.delete("/:id", requireAdmin, wrap(controller.remove));
export default router;
