import { Router } from "express";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { listPendingProperties, approveProperty, listUsers, listComplaints } from "../controllers/admin.controller.js";

const router = Router();

router.use(requireAuth, requireRole("ADMIN"));

router.get("/properties/pending", listPendingProperties);
router.patch("/properties/:id/approve", approveProperty);

router.get("/users", listUsers);
router.get("/complaints", listComplaints);

export default router;
