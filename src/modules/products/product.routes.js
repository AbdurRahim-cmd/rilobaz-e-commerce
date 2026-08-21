import express from "express";

import {
  createProduct,
  getProducts,
  getAdminProducts,
  getProductById,
  updateProduct,
  deleteProduct,
} from "./product.controller.js";

import {
  createProductSchema,
  updateProductSchema,
} from "./product.validation.js";

import validate from "../../middlewares/validate.middleware.js";
import authenticate from "../../middlewares/auth.middleware.js";
import authorize from "../../middlewares/authorize.middleware.js";

import {
  validateProductId,
  validateProductQuery,
} from "./product.middleware.js";

const router = express.Router();

/*
 * CUSTOMER
 */

// Product listing
router.get("/", validateProductQuery, getProducts);

router.get(
  "/admin/list",
  authenticate,
  authorize("ADMIN"),
  validateProductQuery,
  getAdminProducts
);

// Single product
router.get("/:id", validateProductId, getProductById);

/*
 * ADMIN
 */

// Create
router.post(
  "/",
  authenticate,
  authorize("ADMIN"),
  validate(createProductSchema),
  createProduct
);

// Update
router.put(
  "/:id",
  authenticate,
  authorize("ADMIN"),
  validateProductId,
  validate(updateProductSchema),
  updateProduct
);

// Delete
router.delete(
  "/:id",
  authenticate,
  authorize("ADMIN"),
  validateProductId,
  deleteProduct
);

export default router;
