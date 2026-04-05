import { Router } from "express";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { createComplaint, myComplaints, ownerComplaints, updateComplaintStatus } from "../controllers/complaint.controller.js";
import { complaintCreateSchema, complaintStatusSchema } from "../validation/complaint.validation.js";

const router = Router();

router.post("/", requireAuth, requireRole("TENANT", "ADMIN"), validate(complaintCreateSchema), createComplaint);
router.get("/mine", requireAuth, requireRole("TENANT", "ADMIN"), myComplaints);

router.get("/owner", requireAuth, requireRole("OWNER", "ADMIN"), ownerComplaints);
router.patch("/:id/status", requireAuth, requireRole("OWNER", "ADMIN"), validate(complaintStatusSchema), updateComplaintStatus);

export default router;
