import HTTP_STATUS from "../constants/httpStatus.js";

const notFoundMiddleware = (req, res) => {
  return res.status(HTTP_STATUS.NOT_FOUND).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
    data: null,
  });
};

export default notFoundMiddleware;
