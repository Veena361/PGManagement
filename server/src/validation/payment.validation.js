import { z } from "zod";

export const paymentCreateSchema = z.object({
  bookingId: z.string().min(1),
  amount: z.number().min(0),
  month: z.string().min(4), // e.g. 2026-02
});
