import mongoose from "mongoose";

import Product from "./product.model.js";
import Category from "../categories/category.model.js";
import generateSku from "../../utils/generateSku.js";
import AppError from "../../utils/AppError.js";
import HTTP_STATUS from "../../constants/httpStatus.js";

/*
 * Check whether category exists.
 */
const validateCategory = async (categoryId) => {
  if (!mongoose.isValidObjectId(categoryId)) {
    throw new AppError("Invalid category ID", HTTP_STATUS.BAD_REQUEST);
  }

  const category = await Category.findById(categoryId);

  if (!category) {
    throw new AppError("Category not found", HTTP_STATUS.NOT_FOUND);
  }

  return category;
};

/*
 * Find the selected category and
 * every child/subcategory under it.
 *
 * Works with unlimited nesting.
 */
const getCategoryAndDescendants = async (categoryId) => {
  await validateCategory(categoryId);

  const categoryIds = [categoryId];
  let currentLevel = [categoryId];

  while (currentLevel.length > 0) {
    const children = await Category.find({
      parent: {
        $in: currentLevel,
      },
    }).select("_id");

    const childIds = children.map((category) => category._id.toString());

    if (childIds.length === 0) {
      break;
    }

    categoryIds.push(...childIds);

    currentLevel = childIds;
  }

  return categoryIds;
};

/*
 * CREATE PRODUCT
 */

const createProduct = async ({
  name,
  description,
  price,
  salePrice,
  stock,
  category,
  status,
}) => {
  await validateCategory(category);

  // Generate SKU automatically from product name
  const sku = generateSku(name);

  // Check whether product already exists
  const existingProduct = await Product.findOne({
    sku,
  });

  if (existingProduct) {
    throw new AppError(
      "Product with this name already exists. Please update the existing product instead.",
      HTTP_STATUS.CONFLICT
    );
  }

  const product = await Product.create({
    name,
    sku,
    description,
    price,
    salePrice,
    stock,
    category,
    status,
  });

  return {
    message: "Product created successfully",
    data: product,
  };
};

/*
 * GET CUSTOMER PRODUCTS
 *
 * Supports:
 * search
 * category
 * child categories
 * price filtering
 * sorting
 * pagination
 */
const getProducts = async ({
  search,
  category,
  minPrice,
  maxPrice,
  sortBy,
  sortOrder,
  page,
  limit,
}) => {
  const filter = {
    status: "ACTIVE",
  };

  /*
   * SEARCH
   */
  if (search) {
    const searchRegex = new RegExp(
      search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
      "i"
    );

    filter.$or = [
      {
        name: searchRegex,
      },
      {
        sku: searchRegex,
      },
      {
        description: searchRegex,
      },
    ];
  }

  /*
   * CATEGORY + ALL DESCENDANTS
   */
  if (category) {
    const categoryIds = await getCategoryAndDescendants(category);

    filter.category = {
      $in: categoryIds,
    };
  }

  /*
   * PRICE FILTER
   */
  if (minPrice !== undefined || maxPrice !== undefined) {
    filter.price = {};

    if (minPrice !== undefined) {
      filter.price.$gte = minPrice;
    }

    if (maxPrice !== undefined) {
      filter.price.$lte = maxPrice;
    }
  }

  /*
   * SORTING
   */
  const sort = {
    [sortBy]: sortOrder === "asc" ? 1 : -1,
  };

  /*
   * PAGINATION
   */
  const skip = (page - 1) * limit;

  const [products, total] = await Promise.all([
    Product.find(filter)
      .populate("category", "name parent")
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .lean(),

    Product.countDocuments(filter),
  ]);

  return {
    message: "Products retrieved successfully",
    data: {
      products,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    },
  };
};

/*
 * ADMIN PRODUCT LIST
 *
 * Admin can see ACTIVE + INACTIVE products.
 */
const getAdminProducts = async ({
  search,
  category,
  minPrice,
  maxPrice,
  sortBy,
  sortOrder,
  page,
  limit,
}) => {
  const filter = {};

  if (search) {
    const searchRegex = new RegExp(
      search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
      "i"
    );

    filter.$or = [
      {
        name: searchRegex,
      },
      {
        sku: searchRegex,
      },
      {
        description: searchRegex,
      },
    ];
  }

  if (category) {
    const categoryIds = await getCategoryAndDescendants(category);

    filter.category = {
      $in: categoryIds,
    };
  }

  if (minPrice !== undefined || maxPrice !== undefined) {
    filter.price = {};

    if (minPrice !== undefined) {
      filter.price.$gte = minPrice;
    }

    if (maxPrice !== undefined) {
      filter.price.$lte = maxPrice;
    }
  }

  const sort = {
    [sortBy]: sortOrder === "asc" ? 1 : -1,
  };

  const skip = (page - 1) * limit;

  const [products, total] = await Promise.all([
    Product.find(filter)
      .populate("category", "name parent")
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .lean(),

    Product.countDocuments(filter),
  ]);

  return {
    message: "Products retrieved successfully",
    data: {
      products,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    },
  };
};

/*
 * GET PRODUCT BY ID
 */
const getProductById = async (productId) => {
  const product = await Product.findById(productId).populate(
    "category",
    "name parent"
  );

  if (!product) {
    throw new AppError("Product not found", HTTP_STATUS.NOT_FOUND);
  }

  return {
    message: "Product retrieved successfully",
    data: product,
  };
};

/*
 * UPDATE PRODUCT
 */
const updateProduct = async (productId, updateData) => {
  const product = await Product.findById(productId);

  if (!product) {
    throw new AppError("Product not found", HTTP_STATUS.NOT_FOUND);
  }

  /*
   * If category is being changed,
   * make sure it exists.
   */
  if (updateData.category) {
    await validateCategory(updateData.category);
  }

  /*
   * If product name is changed,
   * generate a new SKU automatically.
   */
  if (updateData.name) {
    const newSku = generateSku(updateData.name);

    /*
     * Check whether another product
     * already has this SKU.
     */
    const existingProduct = await Product.findOne({
      sku: newSku,
      _id: {
        $ne: productId,
      },
    });

    if (existingProduct) {
      throw new AppError(
        "A product with this name already exists",
        HTTP_STATUS.CONFLICT
      );
    }

    updateData.sku = newSku;
  }

  /*
   * Validate sale price against
   * the final product price.
   */
  const finalPrice = updateData.price ?? product.price;

  const finalSalePrice =
    updateData.salePrice !== undefined
      ? updateData.salePrice
      : product.salePrice;

  if (
    finalSalePrice !== null &&
    finalSalePrice !== undefined &&
    finalSalePrice > finalPrice
  ) {
    throw new AppError(
      "Sale price cannot be greater than price",
      HTTP_STATUS.BAD_REQUEST
    );
  }

  /*
   * Update product.
   */
  Object.assign(product, updateData);

  await product.save();

  return {
    message: "Product updated successfully",
    data: product,
  };
};

/*
 * DELETE PRODUCT
 */
const deleteProduct = async (productId) => {
  const product = await Product.findById(productId);

  if (!product) {
    throw new AppError("Product not found", HTTP_STATUS.NOT_FOUND);
  }

  await Product.findByIdAndDelete(productId);

  return {
    message: "Product deleted successfully",
    data: null,
  };
};

export {
  createProduct,
  getProducts,
  getAdminProducts,
  getProductById,
  updateProduct,
  deleteProduct,
};
