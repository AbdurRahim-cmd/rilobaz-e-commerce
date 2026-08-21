import HTTP_STATUS from "../constants/httpStatus.js";

const validate = (schema) => {
  return (req, res, next) => {
    const result = schema.safeParse(req.body);

    if (!result.success) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        success: false,
        message: "Validation failed",
        data: result.error.issues.map((issue) => issue.message),
      });
    }

    req.body = result.data;

    next();
  };
};

export default validate;
