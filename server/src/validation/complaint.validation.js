import { z } from "zod";

export const complaintCreateSchema = z.object({
  propertyId: z.string().min(1),
  bookingId: z.string().optional(),
  subject: z.string().min(3),
  message: z.string().min(5),
});

export const complaintStatusSchema = z.object({
  status: z.enum(["OPEN", "IN_PROGRESS", "RESOLVED"]),
});
