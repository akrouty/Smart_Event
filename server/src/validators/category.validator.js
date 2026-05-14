import ApiError from "../utils/ApiError.js";

const validate = (rules) => (req, res, next) => {
  const errors = rules(req.body || {});

  if (errors.length) {
    return next(new ApiError(400, "Validation failed", errors));
  }

  return next();
};

export const validateCreateCategory = validate((body) => {
  const errors = [];

  if (!body.name || body.name.trim().length < 2) {
    errors.push({ field: "name", message: "Category name must be at least 2 characters" });
  }

  return errors;
});

export const validateUpdateCategory = validate((body) => {
  const errors = [];

  if (body.name !== undefined && body.name.trim().length < 2) {
    errors.push({ field: "name", message: "Category name must be at least 2 characters" });
  }

  if (body.isActive !== undefined && typeof body.isActive !== "boolean") {
    errors.push({ field: "isActive", message: "isActive must be a boolean" });
  }

  return errors;
});
