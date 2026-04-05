import { Router } from "express";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import {
  createProperty,
  updateProperty,
  deleteProperty,
  listProperties,
  getProperty,
  myProperties,
} from "../controllers/property.controller.js";
import { propertyCreateSchema, propertyUpdateSchema, propertySearchSchema } from "../validation/property.validation.js";

const router = Router();

router.get("/", validate(propertySearchSchema, "query"), listProperties);
router.get("/mine", requireAuth, requireRole("ADMIN", "OWNER"), myProperties);

// NOTE: property details allow unauth access (approved only); for owner/admin to view pending, pass cookie
router.get("/:id", getProperty);

router.post("/", requireAuth, requireRole("ADMIN", "OWNER"), validate(propertyCreateSchema), createProperty);
router.put("/:id", requireAuth, requireRole("ADMIN", "OWNER"), validate(propertyUpdateSchema), updateProperty);
router.delete("/:id", requireAuth, requireRole("ADMIN", "OWNER"), deleteProperty);

export default router;
