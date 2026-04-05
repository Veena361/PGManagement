import { z } from "zod";

export const propertyCreateSchema = z.object({
  title: z.string().min(3),
  description: z.string().min(5).optional(),
  addressLine: z.string().min(3),
  city: z.string().min(2),
  state: z.string().min(2),
  pincode: z.string().min(3).max(12).optional(),
  amenities: z.array(z.string()).default([]),
  foodOptions: z.array(z.string()).default([]),
  rules: z.array(z.string()).default([]),
  images: z.array(z.string()).default([]),
});

export const propertyUpdateSchema = propertyCreateSchema.partial();

export const propertySearchSchema = z.object({
  q: z.string().optional(),
  city: z.string().optional(),
  roomType: z.enum(["SINGLE", "DOUBLE", "TRIPLE"]).optional(),
  minPrice: z.coerce.number().optional(),
  maxPrice: z.coerce.number().optional(),
  amenities: z.string().optional(), // comma-separated
});
