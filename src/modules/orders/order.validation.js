import { z } from "zod";

const createOrderSchema = z.object({
  items: z
    .array(
      z.object({
        product: z.string().min(1, "Product ID is required"),

        quantity: z
          .number()
          .int("Quantity must be a whole number")
          .min(1, "Quantity must be at least 1"),
      })
    )
    .min(1, "Order must contain at least one product"),
});

const updateOrderStatusSchema = z.object({
  status: z.enum(["PENDING", "CONFIRMED", "SHIPPED", "DELIVERED", "CANCELLED"]),
});

export { createOrderSchema, updateOrderStatusSchema };
