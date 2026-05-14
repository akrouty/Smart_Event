import ApiError from "../utils/ApiError.js";

const validStatuses = ["draft", "published", "cancelled", "completed", "pending_approval", "rejected"];
const sortOptions = ["newest", "oldest", "price_asc", "price_desc", "date_asc", "date_desc", "popular"];

const isEmpty = (value) => value === undefined || value === null || String(value).trim() === "";
const isValidDate = (value) => !Number.isNaN(new Date(value).getTime());

const validate = (rules, source = "body") => (req, res, next) => {
  const errors = rules(req[source] || {});

  if (errors.length) {
    return next(new ApiError(400, "Validation failed", errors));
  }

  return next();
};

const validateDateRange = (body, errors) => {
  if (!isEmpty(body.startDate) && !isValidDate(body.startDate)) {
    errors.push({ field: "startDate", message: "startDate must be a valid date" });
  }

  if (!isEmpty(body.endDate) && !isValidDate(body.endDate)) {
    errors.push({ field: "endDate", message: "endDate must be a valid date" });
  }

  if (!isEmpty(body.startDate) && !isEmpty(body.endDate) && isValidDate(body.startDate) && isValidDate(body.endDate)) {
    if (new Date(body.endDate) < new Date(body.startDate)) {
      errors.push({ field: "endDate", message: "End date cannot be before start date" });
    }
  }
};

export const validateCreateEvent = validate((body) => {
  const errors = [];

  if (isEmpty(body.title)) errors.push({ field: "title", message: "Title is required" });
  if (isEmpty(body.description)) errors.push({ field: "description", message: "Description is required" });
  if (isEmpty(body.category)) errors.push({ field: "category", message: "Category is required" });
  if (isEmpty(body.city) && isEmpty(body.location?.city)) errors.push({ field: "city", message: "City is required" });
  if (isEmpty(body.country) && isEmpty(body.location?.country)) {
    errors.push({ field: "country", message: "Country is required" });
  }
  if (isEmpty(body.startDate)) errors.push({ field: "startDate", message: "Start date is required" });

  if (isEmpty(body.price) || Number(body.price) < 0) {
    errors.push({ field: "price", message: "Price must be greater than or equal to 0" });
  }

  if (isEmpty(body.capacity) || Number(body.capacity) < 1) {
    errors.push({ field: "capacity", message: "Capacity must be at least 1" });
  }

  if (body.status && !validStatuses.includes(body.status)) {
    errors.push({ field: "status", message: "Invalid event status" });
  }

  validateDateRange(body, errors);

  return errors;
});

export const validateUpdateEvent = validate((body) => {
  const errors = [];

  if (body.title !== undefined && isEmpty(body.title)) errors.push({ field: "title", message: "Title cannot be empty" });
  if (body.description !== undefined && isEmpty(body.description)) {
    errors.push({ field: "description", message: "Description cannot be empty" });
  }
  if (body.city !== undefined && isEmpty(body.city)) errors.push({ field: "city", message: "City cannot be empty" });
  if (body.country !== undefined && isEmpty(body.country)) {
    errors.push({ field: "country", message: "Country cannot be empty" });
  }

  if (body.price !== undefined && Number(body.price) < 0) {
    errors.push({ field: "price", message: "Price must be greater than or equal to 0" });
  }

  if (body.capacity !== undefined && Number(body.capacity) < 1) {
    errors.push({ field: "capacity", message: "Capacity must be at least 1" });
  }

  if (body.status && !validStatuses.includes(body.status)) {
    errors.push({ field: "status", message: "Invalid event status" });
  }

  validateDateRange(body, errors);

  return errors;
});

export const validateEventQuery = validate((query) => {
  const errors = [];

  if (query.minPrice !== undefined && Number(query.minPrice) < 0) {
    errors.push({ field: "minPrice", message: "minPrice must be greater than or equal to 0" });
  }

  if (query.maxPrice !== undefined && Number(query.maxPrice) < 0) {
    errors.push({ field: "maxPrice", message: "maxPrice must be greater than or equal to 0" });
  }

  if (query.minPrice !== undefined && query.maxPrice !== undefined && Number(query.minPrice) > Number(query.maxPrice)) {
    errors.push({ field: "maxPrice", message: "maxPrice must be greater than or equal to minPrice" });
  }

  if (query.status && !validStatuses.includes(query.status)) {
    errors.push({ field: "status", message: "Invalid event status" });
  }

  if (query.sort && !sortOptions.includes(query.sort)) {
    errors.push({ field: "sort", message: "Invalid sort option" });
  }

  if (query.page !== undefined && Number(query.page) < 1) {
    errors.push({ field: "page", message: "page must be at least 1" });
  }

  if (query.limit !== undefined && Number(query.limit) < 1) {
    errors.push({ field: "limit", message: "limit must be at least 1" });
  }

  return errors;
}, "query");
