import express from "express";

import {
  createCategory,
  getCategories,
  getCategoryById,
  updateCategory,
  deleteCategory,
  getCategoryTree,
} from "./category.controller.js";

import {
  createCategorySchema,
  updateCategorySchema,
} from "./category.validation.js";

import validate from "../../middlewares/validate.middleware.js";
import authenticate from "../../middlewares/auth.middleware.js";
import authorize from "../../middlewares/authorize.middleware.js";

import { validateCategoryId } from "./category.middleware.js";

const router = express.Router();

/*
 * Public routes
 */

router.get("/tree", getCategoryTree);

router.get("/", getCategories);

router.get("/:id", validateCategoryId, getCategoryById);

/*
 * Admin routes
 */

router.post(
  "/",
  authenticate,
  authorize("ADMIN"),
  validate(createCategorySchema),
  createCategory
);

router.put(
  "/:id",
  authenticate,
  authorize("ADMIN"),
  validateCategoryId,
  validate(updateCategorySchema),
  updateCategory
);

router.delete(
  "/:id",
  authenticate,
  authorize("ADMIN"),
  validateCategoryId,
  deleteCategory
);

export default router;
