import express from "express";
import {
  cancelBooking,
  createBooking,
  getAdminBookings,
  getBooking,
  getEventBookings,
  getMyBookings,
  updateBookingStatus,
} from "../controllers/booking.controller.js";
import { protect } from "../middleware/auth.middleware.js";
import { authorize } from "../middleware/role.middleware.js";
import { validateBookingQuery, validateCancelBooking, validateCreateBooking } from "../validators/booking.validator.js";

const router = express.Router();

router.use(protect);

router.post("/", validateCreateBooking, createBooking);
router.get("/me", validateBookingQuery, getMyBookings);
router.get("/admin/all", authorize("admin"), validateBookingQuery, getAdminBookings);
router.get("/event/:eventId", authorize("organizer", "admin"), validateBookingQuery, getEventBookings);
router.patch("/:id/status", authorize("organizer", "admin"), updateBookingStatus);
router.patch("/:id/cancel", validateCancelBooking, cancelBooking);
router.get("/:id", getBooking);

export default router;
