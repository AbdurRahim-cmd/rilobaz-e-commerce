import { z } from "zod";

const createCategorySchema = z.object({
  name: z.string().trim().min(2, "Category name must be at least 2 characters"),

  description: z.string().trim().optional(),

  parent: z.string().nullable().optional(),

  isActive: z.boolean().optional(),
});

const updateCategorySchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Category name must be at least 2 characters")
    .optional(),

  description: z.string().trim().optional(),

  parent: z.string().nullable().optional(),

  isActive: z.boolean().optional(),
});

export { createCategorySchema, updateCategorySchema };
