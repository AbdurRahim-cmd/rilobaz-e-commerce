import jwt from "jsonwebtoken";

import HTTP_STATUS from "../constants/httpStatus.js";
import AppError from "../utils/AppError.js";

const authenticate = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      throw new AppError(
        "Authentication token is required",
        HTTP_STATUS.UNAUTHORIZED
      );
    }

    const token = authHeader.split(" ")[1];

    const decoded = jwt.verify(token, process.env.JWT_ACCESS_SECRET);

    req.user = {
      userId: decoded.userId,
      role: decoded.role,
    };

    next();
  } catch (error) {
    if (error.name === "JsonWebTokenError") {
      return next(
        new AppError("Invalid authentication token", HTTP_STATUS.UNAUTHORIZED)
      );
    }

    if (error.name === "TokenExpiredError") {
      return next(
        new AppError(
          "Authentication token has expired",
          HTTP_STATUS.UNAUTHORIZED
        )
      );
    }

    next(error);
  }
};

export default authenticate;
