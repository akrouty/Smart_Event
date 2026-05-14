import mongoose from "mongoose";
import ApiError from "../utils/ApiError.js";

const validStatuses = ["confirmed", "cancelled", "checked_in"];

const isEmpty = (value) => value === undefined || value === null || String(value).trim() === "";
const isValidDate = (value) => !Number.isNaN(new Date(value).getTime());
const isValidObjectId = (value) => mongoose.Types.ObjectId.isValid(String(value));

const validate = (rules, source = "body") => (req, res, next) => {
  const errors = rules(req[source] || {});

  if (errors.length) {
    return next(new ApiError(400, "Validation failed", errors));
  }

  return next();
};

export const validateCreateBooking = validate((body) => {
  const errors = [];

  if (isEmpty(body.event)) {
    errors.push({ field: "event", message: "Event is required" });
  } else if (!isValidObjectId(body.event)) {
    errors.push({ field: "event", message: "Event must be a valid id" });
  }

  if (isEmpty(body.quantity)) {
    errors.push({ field: "quantity", message: "Quantity is required" });
  } else if (!Number.isInteger(Number(body.quantity)) || Number(body.quantity) < 1) {
    errors.push({ field: "quantity", message: "Quantity must be a number greater than or equal to 1" });
  }

  return errors;
});

export const validateCancelBooking = (req, res, next) => next();

export const validateBookingQuery = validate((query) => {
  const errors = [];

  if (query.page !== undefined && (!Number.isInteger(Number(query.page)) || Number(query.page) < 1)) {
    errors.push({ field: "page", message: "page must be at least 1" });
  }

  if (query.limit !== undefined && (!Number.isInteger(Number(query.limit)) || Number(query.limit) < 1)) {
    errors.push({ field: "limit", message: "limit must be at least 1" });
  }

  if (query.status && !validStatuses.includes(query.status)) {
    errors.push({ field: "status", message: "Invalid booking status" });
  }

  ["event", "user"].forEach((field) => {
    if (query[field] !== undefined && !isValidObjectId(query[field])) {
      errors.push({ field, message: `${field} must be a valid id` });
    }
  });

  ["startDate", "endDate"].forEach((field) => {
    if (query[field] !== undefined && !isValidDate(query[field])) {
      errors.push({ field, message: `${field} must be a valid date` });
    }
  });

  if (query.startDate && query.endDate && isValidDate(query.startDate) && isValidDate(query.endDate)) {
    if (new Date(query.endDate) < new Date(query.startDate)) {
      errors.push({ field: "endDate", message: "endDate cannot be before startDate" });
    }
  }

  return errors;
}, "query");

export { validStatuses };
