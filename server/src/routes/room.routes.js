import { Router } from "express";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { createRoom, updateRoom, deleteRoom } from "../controllers/room.controller.js";
import { roomCreateSchema, roomUpdateSchema } from "../validation/room.validation.js";

const router = Router();

router.post("/", requireAuth, requireRole("ADMIN", "OWNER"), validate(roomCreateSchema), createRoom);
router.put("/:id", requireAuth, requireRole("ADMIN", "OWNER"), validate(roomUpdateSchema), updateRoom);
router.delete("/:id", requireAuth, requireRole("ADMIN", "OWNER"), deleteRoom);

export default router;
