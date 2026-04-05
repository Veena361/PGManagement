import { z } from "zod";

export const roomCreateSchema = z.object({
  propertyId: z.string().min(1),
  type: z.enum(["SINGLE", "DOUBLE", "TRIPLE"]),
  totalBeds: z.number().int().min(1),
  pricePerMonth: z.number().min(0),
});

export const roomUpdateSchema = z.object({
  type: z.enum(["SINGLE", "DOUBLE", "TRIPLE"]).optional(),
  totalBeds: z.number().int().min(1).optional(),
  availableBeds: z.number().int().min(0).optional(),
  pricePerMonth: z.number().min(0).optional(),
});
