import HTTP_STATUS from "../constants/httpStatus.js";

const errorMiddleware = (error, req, res, next) => {
  console.error(error);

  const statusCode = error.statusCode || HTTP_STATUS.INTERNAL_SERVER_ERROR;

  return res.status(statusCode).json({
    success: false,
    message: error.message || "Internal server error",
    data: null,
  });
};

export default errorMiddleware;
