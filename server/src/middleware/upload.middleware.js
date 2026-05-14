import fs from "fs";
import path from "path";
import multer from "multer";
import ApiError from "../utils/ApiError.js";

const eventsUploadDir = path.join(process.cwd(), "uploads", "events");
const allowedExtensions = [".jpg", ".jpeg", ".png", ".webp"];
const allowedMimeTypes = ["image/jpeg", "image/png", "image/webp"];

fs.mkdirSync(eventsUploadDir, { recursive: true });

export const getEventImagePublicPath = (file) => {
  if (!file?.filename) return "";
  return `/uploads/events/${file.filename}`;
};

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, eventsUploadDir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const random = Math.random().toString(36).slice(2, 10);
    cb(null, `event-${Date.now()}-${random}${ext}`);
  },
});

const fileFilter = (req, file, cb) => {
  const ext = path.extname(file.originalname).toLowerCase();

  if (!allowedExtensions.includes(ext) || !allowedMimeTypes.includes(file.mimetype)) {
    return cb(new ApiError(400, "Only jpg, jpeg, png, and webp images are allowed"));
  }

  return cb(null, true);
};

export const uploadEventImage = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024,
  },
});
