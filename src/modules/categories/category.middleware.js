import mongoose from "mongoose";

import AppError from "../../utils/AppError.js";
import HTTP_STATUS from "../../constants/httpStatus.js";

const validateCategoryId = (req, res, next) => {
  const { id } = req.params;

  if (!mongoose.isValidObjectId(id)) {
    return next(new AppError("Invalid category ID", HTTP_STATUS.BAD_REQUEST));
  }

  next();
};

export { validateCategoryId };
