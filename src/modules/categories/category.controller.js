import * as categoryService from "./category.service.js";

import HTTP_STATUS from "../../constants/httpStatus.js";

const createCategory = async (req, res, next) => {
  try {
    const result = await categoryService.createCategory(req.body);

    return res.status(HTTP_STATUS.CREATED).json({
      success: true,
      message: result.message,
      data: result.data,
    });
  } catch (error) {
    next(error);
  }
};

const getCategories = async (req, res, next) => {
  try {
    const result = await categoryService.getCategories();

    return res.status(HTTP_STATUS.OK).json({
      success: true,
      message: result.message,
      data: result.data,
    });
  } catch (error) {
    next(error);
  }
};

const getCategoryById = async (req, res, next) => {
  try {
    const result = await categoryService.getCategoryById(req.params.id);

    return res.status(HTTP_STATUS.OK).json({
      success: true,
      message: result.message,
      data: result.data,
    });
  } catch (error) {
    next(error);
  }
};

const updateCategory = async (req, res, next) => {
  try {
    const result = await categoryService.updateCategory(
      req.params.id,
      req.body
    );

    return res.status(HTTP_STATUS.OK).json({
      success: true,
      message: result.message,
      data: result.data,
    });
  } catch (error) {
    next(error);
  }
};

const deleteCategory = async (req, res, next) => {
  try {
    const result = await categoryService.deleteCategory(req.params.id);

    return res.status(HTTP_STATUS.OK).json({
      success: true,
      message: result.message,
      data: result.data,
    });
  } catch (error) {
    next(error);
  }
};

const getCategoryTree = async (req, res, next) => {
  try {
    const result = await categoryService.getCategoryTree();

    return res.status(HTTP_STATUS.OK).json({
      success: true,
      message: result.message,
      data: result.data,
    });
  } catch (error) {
    next(error);
  }
};

export {
  createCategory,
  getCategories,
  getCategoryById,
  updateCategory,
  deleteCategory,
  getCategoryTree,
};
