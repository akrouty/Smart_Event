import asyncHandler from "../utils/asyncHandler.js";
import * as categoryService from "../services/category.service.js";

export const createCategory = asyncHandler(async (req, res) => {
  const category = await categoryService.createCategory(req.body);

  res.status(201).json({
    success: true,
    message: "Category created successfully",
    data: { category },
  });
});

export const getCategories = asyncHandler(async (req, res) => {
  const categories = await categoryService.getCategories();

  res.status(200).json({
    success: true,
    message: "Categories fetched successfully",
    data: { categories },
  });
});

export const getCategory = asyncHandler(async (req, res) => {
  const category = await categoryService.getCategoryBySlug(req.params.slug);

  res.status(200).json({
    success: true,
    message: "Category fetched successfully",
    data: { category },
  });
});

export const updateCategory = asyncHandler(async (req, res) => {
  const category = await categoryService.updateCategory(req.params.id, req.body);

  res.status(200).json({
    success: true,
    message: "Category updated successfully",
    data: { category },
  });
});

export const deleteCategory = asyncHandler(async (req, res) => {
  await categoryService.deleteCategory(req.params.id);

  res.status(200).json({
    success: true,
    message: "Category deleted successfully",
    data: null,
  });
});

export const seedCategories = asyncHandler(async (req, res) => {
  const result = await categoryService.seedDefaultCategories();

  res.status(201).json({
    success: true,
    message: "Default categories seeded successfully",
    data: result,
  });
});
