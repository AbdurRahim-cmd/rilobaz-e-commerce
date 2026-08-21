import { z } from "zod";

const createProductSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "Product name must be at least 2 characters"),

    description: z.string().trim().optional(),

    price: z.number().min(0, "Price cannot be negative"),

    salePrice: z
      .number()
      .min(0, "Sale price cannot be negative")
      .nullable()
      .optional(),

    stock: z.number().int().min(0, "Stock cannot be negative"),

    category: z.string().min(1, "Category is required"),

    status: z.enum(["ACTIVE", "INACTIVE"]).optional(),
  })
  .superRefine((data, ctx) => {
    if (
      data.price !== undefined &&
      data.salePrice !== undefined &&
      data.salePrice !== null &&
      data.salePrice > data.price
    ) {
      ctx.addIssue({
        code: "custom",
        message: "Sale price cannot be greater than price",
        path: ["salePrice"],
      });
    }
  });

const updateProductSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "Product name must be at least 2 characters")
      .optional(),

    sku: z
      .string()
      .trim()
      .min(2, "SKU must be at least 2 characters")
      .optional(),

    description: z.string().trim().optional(),

    price: z.number().min(0, "Price cannot be negative").optional(),

    salePrice: z
      .number()
      .min(0, "Sale price cannot be negative")
      .nullable()
      .optional(),

    stock: z
      .number()
      .int("Stock must be a whole number")
      .min(0, "Stock cannot be negative")
      .optional(),

    category: z.string().optional(),

    status: z.enum(["ACTIVE", "INACTIVE"]).optional(),
  })
  .superRefine((data, ctx) => {
    if (
      data.price !== undefined &&
      data.salePrice !== undefined &&
      data.salePrice !== null &&
      data.salePrice > data.price
    ) {
      ctx.addIssue({
        code: "custom",
        message: "Sale price cannot be greater than price",
        path: ["salePrice"],
      });
    }
  });

const productQuerySchema = z.object({
  search: z.string().trim().optional(),

  category: z.string().optional(),

  minPrice: z.coerce
    .number()
    .min(0, "Minimum price cannot be negative")
    .optional(),

  maxPrice: z.coerce
    .number()
    .min(0, "Maximum price cannot be negative")
    .optional(),

  sortBy: z.enum(["price", "name", "createdAt", "stock"]).default("createdAt"),

  sortOrder: z.enum(["asc", "desc"]).default("desc"),

  page: z.coerce.number().int().min(1).default(1),

  limit: z.coerce.number().int().min(1).max(100).default(10),
});

export { createProductSchema, updateProductSchema, productQuerySchema };
