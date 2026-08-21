import mongoose from "mongoose";

import AppError from "../../utils/AppError.js";
import HTTP_STATUS from "../../constants/httpStatus.js";

const validateOrderId = (req, res, next) => {
  const { id } = req.params;

  if (!mongoose.isValidObjectId(id)) {
    return next(new AppError("Invalid order ID", HTTP_STATUS.BAD_REQUEST));
  }

  next();
};

export { validateOrderId };
