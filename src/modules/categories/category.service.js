import Category from "./category.model.js";

import AppError from "../../utils/AppError.js";
import HTTP_STATUS from "../../constants/httpStatus.js";

const checkParentCategory = async (parentId) => {
  if (!parentId) {
    return null;
  }

  const parentCategory = await Category.findById(parentId);

  if (!parentCategory) {
    throw new AppError("Parent category not found", HTTP_STATUS.NOT_FOUND);
  }

  return parentCategory;
};

const checkCircularRelationship = async (categoryId, parentId) => {
  let currentParentId = parentId;

  while (currentParentId) {
    // Category cannot become its own parent
    if (currentParentId.toString() === categoryId.toString()) {
      throw new AppError(
        "Circular category relationship is not allowed",
        HTTP_STATUS.BAD_REQUEST
      );
    }

    const parentCategory = await Category.findById(currentParentId).select(
      "parent"
    );

    if (!parentCategory) {
      break;
    }

    currentParentId = parentCategory.parent;
  }
};

const createCategory = async ({ name, description, parent, isActive }) => {
  // Check parent exists
  await checkParentCategory(parent);

  // Prevent duplicate category under same parent
  const existingCategory = await Category.findOne({
    name,
    parent: parent || null,
  });

  if (existingCategory) {
    throw new AppError(
      "Category already exists under this parent",
      HTTP_STATUS.CONFLICT
    );
  }

  const category = await Category.create({
    name,
    description,
    parent: parent || null,
    isActive,
  });

  return {
    message: "Category created successfully",
    data: category,
  };
};

const getCategories = async () => {
  const categories = await Category.find().sort({ name: 1 }).lean();

  return {
    message: "Categories retrieved successfully",
    data: categories,
  };
};

const getCategoryById = async (categoryId) => {
  const category = await Category.findById(categoryId);

  if (!category) {
    throw new AppError("Category not found", HTTP_STATUS.NOT_FOUND);
  }

  return {
    message: "Category retrieved successfully",
    data: category,
  };
};

const updateCategory = async (categoryId, updateData) => {
  const category = await Category.findById(categoryId);

  if (!category) {
    throw new AppError("Category not found", HTTP_STATUS.NOT_FOUND);
  }

  /*
   * Only check parent if the request
   * actually contains a parent field.
   */
  if (updateData.parent !== undefined) {
    const newParentId = updateData.parent;

    // Check parent exists
    await checkParentCategory(newParentId);

    // Prevent circular relationship
    if (newParentId) {
      await checkCircularRelationship(categoryId, newParentId);
    }
  }

  const newName = updateData.name ?? category.name;

  const newParent =
    updateData.parent !== undefined ? updateData.parent : category.parent;

  // Prevent duplicate category under same parent
  const existingCategory = await Category.findOne({
    _id: { $ne: categoryId },
    name: newName,
    parent: newParent || null,
  });

  if (existingCategory) {
    throw new AppError(
      "Category already exists under this parent",
      HTTP_STATUS.CONFLICT
    );
  }

  Object.assign(category, updateData);

  await category.save();

  return {
    message: "Category updated successfully",
    data: category,
  };
};

const deleteCategory = async (categoryId) => {
  const category = await Category.findById(categoryId);

  if (!category) {
    throw new AppError("Category not found", HTTP_STATUS.NOT_FOUND);
  }

  // Don't allow deleting a category
  // while it still has children.
  const childCategory = await Category.findOne({
    parent: categoryId,
  });

  if (childCategory) {
    throw new AppError(
      "Cannot delete category with child categories",
      HTTP_STATUS.CONFLICT
    );
  }

  await Category.findByIdAndDelete(categoryId);

  return {
    message: "Category deleted successfully",
    data: null,
  };
};

const getCategoryTree = async () => {
  const categories = await Category.find().sort({ name: 1 }).lean();

  const categoryMap = new Map();

  // Create children array for every category
  categories.forEach((category) => {
    category.children = [];

    categoryMap.set(category._id.toString(), category);
  });

  const tree = [];

  // Build hierarchy
  categories.forEach((category) => {
    if (!category.parent) {
      tree.push(category);
      return;
    }

    const parentCategory = categoryMap.get(category.parent.toString());

    if (parentCategory) {
      parentCategory.children.push(category);
    }
  });

  return {
    message: "Category hierarchy retrieved successfully",
    data: tree,
  };
};

export {
  createCategory,
  getCategories,
  getCategoryById,
  updateCategory,
  deleteCategory,
  getCategoryTree,
};
