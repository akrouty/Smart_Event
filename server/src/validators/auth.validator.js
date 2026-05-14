import ApiError from "../utils/ApiError.js";

const emailPattern = /^\S+@\S+\.\S+$/;
const registrationRoles = ["organizer", "user"];

const validate = (rules) => (req, res, next) => {
  const errors = rules(req.body || {});

  if (errors.length > 0) {
    return next(new ApiError(400, "Validation failed", errors));
  }

  return next();
};

export const validateRegister = validate((body) => {
  const errors = [];

  if (!body.name || body.name.trim().length < 2) {
    errors.push({ field: "name", message: "Name must be at least 2 characters" });
  }

  if (!body.email || !emailPattern.test(body.email)) {
    errors.push({ field: "email", message: "Please provide a valid email" });
  }

  if (!body.password || body.password.length < 6) {
    errors.push({ field: "password", message: "Password must be at least 6 characters" });
  }

  if (body.role && !registrationRoles.includes(body.role)) {
    errors.push({ field: "role", message: "Role must be organizer or user" });
  }

  return errors;
});

export const validateLogin = validate((body) => {
  const errors = [];

  if (!body.email || !emailPattern.test(body.email)) {
    errors.push({ field: "email", message: "Please provide a valid email" });
  }

  if (!body.password) {
    errors.push({ field: "password", message: "Password is required" });
  }

  return errors;
});
