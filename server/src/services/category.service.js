import Category from "../models/Category.js";
import Event from "../models/Event.js";
import ApiError from "../utils/ApiError.js";
import { generateSlug, generateUniqueSlug } from "../utils/generateSlug.js";

const defaultCategories = ["Music", "Tech", "Business", "Art", "Sports", "Food", "Education", "Travel"];

export const createCategory = async (payload) => {
  const name = payload.name?.trim();
  const requestedSlug = payload.slug?.trim() || name;
  const slug = generateSlug(requestedSlug);

  const duplicate = await Category.findOne({
    $or: [{ name: new RegExp(`^${name}$`, "i") }, { slug }],
  });

  if (duplicate) {
    throw new ApiError(409, "Category name or slug already exists");
  }

  return Category.create({
    name,
    slug,
    description: payload.description || "",
    icon: payload.icon || "",
    isActive: payload.isActive ?? true,
  });
};

export const getCategories = async () => {
  return Category.find({ isActive: true }).sort({ name: 1 });
};

export const getCategoryBySlug = async (slug) => {
  const category = await Category.findOne({ slug, isActive: true });

  if (!category) {
    throw new ApiError(404, "Category not found");
  }

  return category;
};

export const updateCategory = async (id, payload) => {
  const category = await Category.findById(id);

  if (!category) {
    throw new ApiError(404, "Category not found");
  }

  if (payload.name && payload.name.trim() !== category.name) {
    const duplicateName = await Category.findOne({
      _id: { $ne: id },
      name: new RegExp(`^${payload.name.trim()}$`, "i"),
    });

    if (duplicateName) {
      throw new ApiError(409, "Category name already exists");
    }

    category.name = payload.name.trim();
  }

  if (payload.slug || payload.name) {
    category.slug = await generateUniqueSlug(Category, payload.slug || category.name, { excludeId: id });
  }

  if (payload.description !== undefined) category.description = payload.description;
  if (payload.icon !== undefined) category.icon = payload.icon;
  if (payload.isActive !== undefined) category.isActive = payload.isActive;

  return category.save();
};

export const deleteCategory = async (id) => {
  const category = await Category.findById(id);

  if (!category) {
    throw new ApiError(404, "Category not found");
  }

  const eventCount = await Event.countDocuments({ category: id });
  if (eventCount > 0) {
    throw new ApiError(400, "Cannot delete category with existing events");
  }

  await category.deleteOne();
  return category;
};

export const seedDefaultCategories = async () => {
  const inserted = [];
  const existing = [];

  for (const name of defaultCategories) {
    const slug = generateSlug(name);
    const category = await Category.findOne({ $or: [{ name }, { slug }] });

    if (category) {
      existing.push(category);
      continue;
    }

    inserted.push(await Category.create({ name, slug }));
  }

  return { inserted, existing, totalInserted: inserted.length, totalExisting: existing.length };
};
