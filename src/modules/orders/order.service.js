import mongoose from "mongoose";

import Order from "./order.model.js";
import Product from "../products/product.model.js";

import AppError from "../../utils/AppError.js";
import HTTP_STATUS from "../../constants/httpStatus.js";

const createOrder = async (userId, items) => {
  const session = await mongoose.startSession();

  try {
    session.startTransaction();

    const productIds = items.map((item) => item.product);

    const uniqueProductIds = new Set(productIds.map((id) => id.toString()));

    if (uniqueProductIds.size !== productIds.length) {
      throw new AppError(
        "Duplicate products are not allowed in an order",
        HTTP_STATUS.BAD_REQUEST
      );
    }

    for (const productId of productIds) {
      if (!mongoose.isValidObjectId(productId)) {
        throw new AppError("Invalid product ID", HTTP_STATUS.BAD_REQUEST);
      }
    }

    console.log("Product collection:", Product.collection.name);
    console.log("Database:", Product.db.name);

    const products = await Product.find({
      _id: {
        $in: productIds,
      },
      status: "ACTIVE",
    }).session(session);

    console.log(
      "FOUND PRODUCTS:",
      products.map((product) => ({
        id: product._id.toString(),
        name: product.name,
        status: product.status,
        stock: product.stock,
      }))
    );

    if (products.length !== productIds.length) {
      throw new AppError(
        "One or more products are unavailable",
        HTTP_STATUS.BAD_REQUEST
      );
    }

    const productMap = new Map();

    products.forEach((product) => {
      productMap.set(product._id.toString(), product);
    });

    const orderItems = [];
    let totalAmount = 0;

    for (const item of items) {
      const product = productMap.get(item.product.toString());

      if (!product) {
        throw new AppError(
          "Product not found or unavailable",
          HTTP_STATUS.BAD_REQUEST
        );
      }

      if (product.stock < item.quantity) {
        throw new AppError(
          `Insufficient stock for ${product.name}`,
          HTTP_STATUS.CONFLICT
        );
      }

      const price =
        product.salePrice !== null && product.salePrice !== undefined
          ? product.salePrice
          : product.price;

      const subtotal = price * item.quantity;

      orderItems.push({
        product: product._id,
        name: product.name,
        sku: product.sku,
        price,
        quantity: item.quantity,
        subtotal,
      });

      totalAmount += subtotal;
    }

    const [order] = await Order.create(
      [
        {
          user: userId,
          items: orderItems,
          totalAmount,
          status: "PENDING",
        },
      ],
      {
        session,
      }
    );

    for (const item of items) {
      const updatedProduct = await Product.findOneAndUpdate(
        {
          _id: item.product,
          status: "ACTIVE",
          stock: {
            $gte: item.quantity,
          },
        },
        {
          $inc: {
            stock: -item.quantity,
          },
        },
        {
          new: true,
          session,
        }
      );

      if (!updatedProduct) {
        throw new AppError(
          "Stock changed while placing the order. Please try again.",
          HTTP_STATUS.CONFLICT
        );
      }
    }

    await session.commitTransaction();

    return {
      message: "Order created successfully",
      data: order,
    };
  } catch (error) {
    await session.abortTransaction();
    throw error;
  } finally {
    await session.endSession();
  }
};

const getMyOrders = async (userId) => {
  const orders = await Order.find({
    user: userId,
  })
    .populate("items.product", "name sku")
    .sort({
      createdAt: -1,
    })
    .lean();

  return {
    message: "Orders retrieved successfully",
    data: orders,
  };
};

const getOrderById = async (orderId, userId) => {
  const order = await Order.findOne({
    _id: orderId,
    user: userId,
  })
    .populate("items.product", "name sku")
    .lean();

  if (!order) {
    throw new AppError("Order not found", HTTP_STATUS.NOT_FOUND);
  }

  return {
    message: "Order retrieved successfully",
    data: order,
  };
};

const getAllOrders = async () => {
  const orders = await Order.find()
    .populate("user", "name email")
    .populate("items.product", "name sku")
    .sort({
      createdAt: -1,
    })
    .lean();

  return {
    message: "Orders retrieved successfully",
    data: orders,
  };
};

const updateOrderStatus = async (orderId, status) => {
  const order = await Order.findById(orderId);

  if (!order) {
    throw new AppError("Order not found", HTTP_STATUS.NOT_FOUND);
  }

  if (order.status === "DELIVERED") {
    throw new AppError(
      "Delivered order status cannot be changed",
      HTTP_STATUS.BAD_REQUEST
    );
  }

  if (order.status === "CANCELLED") {
    throw new AppError(
      "Cancelled order status cannot be changed",
      HTTP_STATUS.BAD_REQUEST
    );
  }

  order.status = status;

  await order.save();

  return {
    message: "Order status updated successfully",
    data: order,
  };
};

export {
  createOrder,
  getMyOrders,
  getOrderById,
  getAllOrders,
  updateOrderStatus,
};
