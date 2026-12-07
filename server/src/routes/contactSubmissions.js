import { Router } from "express";
import controller from "../controllers/contactSubmissionsController.js";
import { requireAdmin } from "../middleware/auth.js";

const router = Router();
const wrap = (handler) => (req, res, next) =>
  Promise.resolve(handler(req, res, next)).catch(next);

router.post("/", wrap(controller.create));
router.get("/admin", requireAdmin, wrap(controller.list));

export default router;
