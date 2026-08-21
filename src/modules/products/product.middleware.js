import mongoose from "mongoose";

import AppError from "../../utils/AppError.js";
import HTTP_STATUS from "../../constants/httpStatus.js";

import { productQuerySchema } from "./product.validation.js";

const validateProductId = (req, res, next) => {
  const { id } = req.params;

  if (!mongoose.isValidObjectId(id)) {
    return next(new AppError("Invalid product ID", HTTP_STATUS.BAD_REQUEST));
  }

  next();
};

const validateProductQuery = (req, res, next) => {
  const result = productQuerySchema.safeParse(req.query);

  if (!result.success) {
    return res.status(HTTP_STATUS.BAD_REQUEST).json({
      success: false,
      message: "Validation failed",
      data: result.error.issues.map((issue) => issue.message),
    });
  }

  req.productQuery = result.data;

  next();
};

export { validateProductId, validateProductQuery };
