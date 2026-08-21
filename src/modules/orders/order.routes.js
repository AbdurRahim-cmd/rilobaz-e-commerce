import express from "express";

import {
  createOrder,
  getMyOrders,
  getOrderById,
  getAllOrders,
  updateOrderStatus,
} from "./order.controller.js";

import {
  createOrderSchema,
  updateOrderStatusSchema,
} from "./order.validation.js";

import validate from "../../middlewares/validate.middleware.js";
import authenticate from "../../middlewares/auth.middleware.js";
import authorize from "../../middlewares/authorize.middleware.js";

import { validateOrderId } from "./order.middleware.js";

const router = express.Router();

/*
 * Customer
 */

router.post("/", authenticate, validate(createOrderSchema), createOrder);

router.get("/my-orders", authenticate, getMyOrders);

router.get("/:id", authenticate, validateOrderId, getOrderById);

/*
 * Admin
 */

router.get("/admin/all", authenticate, authorize("ADMIN"), getAllOrders);

router.patch(
  "/admin/:id/status",
  authenticate,
  authorize("ADMIN"),
  validateOrderId,
  validate(updateOrderStatusSchema),
  updateOrderStatus
);

export default router;
