import { Router } from "express";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { createPayment, myPayments } from "../controllers/payment.controller.js";
import { paymentCreateSchema } from "../validation/payment.validation.js";

const router = Router();

router.post("/", requireAuth, requireRole("TENANT", "ADMIN"), validate(paymentCreateSchema), createPayment);
router.get("/mine", requireAuth, requireRole("TENANT", "ADMIN"), myPayments);

export default router;
