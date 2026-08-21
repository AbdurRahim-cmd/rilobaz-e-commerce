import * as authService from "./auth.service.js";
import HTTP_STATUS from "../../constants/httpStatus.js";

const register = async (req, res, next) => {
  try {
    const result = await authService.register(req.body);

    return res.status(HTTP_STATUS.CREATED).json({
      success: true,
      message: result.message,
      data: result.data,
    });
  } catch (error) {
    next(error);
  }
};

const login = async (req, res, next) => {
  try {
    const result = await authService.login(req.body);

    return res.status(HTTP_STATUS.OK).json({
      success: true,
      message: result.message,
      data: result.data,
    });
  } catch (error) {
    next(error);
  }
};

const refreshToken = async (req, res, next) => {
  try {
    const { refreshToken } = req.body;

    const result = await authService.refreshAccessToken(refreshToken);

    res.status(HTTP_STATUS.OK).json(result);
  } catch (error) {
    next(error);
  }
};

export { register, login, refreshToken };
