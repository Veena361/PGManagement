import { Router } from "express";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { createBooking, cancelBooking, myBookings, ownerBookings } from "../controllers/booking.controller.js";
import { bookingCreateSchema } from "../validation/booking.validation.js";

const router = Router();

router.post("/", requireAuth, requireRole("TENANT", "ADMIN"), validate(bookingCreateSchema), createBooking);
router.get("/mine", requireAuth, requireRole("TENANT", "ADMIN"), myBookings);
router.post("/:id/cancel", requireAuth, cancelBooking);

router.get("/owner", requireAuth, requireRole("OWNER", "ADMIN"), ownerBookings);

export default router;
