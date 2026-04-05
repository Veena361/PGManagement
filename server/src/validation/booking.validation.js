import { z } from "zod";

export const bookingCreateSchema = z.object({
  roomId: z.string().min(1),
  checkInDate: z.string().min(4), // ISO date string
  months: z.number().int().min(1).max(24).default(1),
});
