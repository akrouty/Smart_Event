import express from "express";
import {
  createEvent,
  deleteEvent,
  getAdminEvents,
  getEvent,
  getEvents,
  getMyEvents,
  toggleFeatured,
  updateEvent,
  updateEventStatus,
} from "../controllers/event.controller.js";
import { protect } from "../middleware/auth.middleware.js";
import { authorize } from "../middleware/role.middleware.js";
import { uploadEventImage } from "../middleware/upload.middleware.js";
import { validateCreateEvent, validateEventQuery, validateUpdateEvent } from "../validators/event.validator.js";

const router = express.Router();

router.get("/", validateEventQuery, getEvents);
router.post(
  "/",
  protect,
  authorize("organizer", "admin"),
  uploadEventImage.single("image"),
  validateCreateEvent,
  createEvent,
);

router.get("/organizer/my-events", protect, authorize("organizer", "admin"), validateEventQuery, getMyEvents);
router.get("/admin/all", protect, authorize("admin"), validateEventQuery, getAdminEvents);

router.patch("/:id/status", protect, authorize("admin"), updateEventStatus);
router.patch("/:id/featured", protect, authorize("admin"), toggleFeatured);
router.patch(
  "/:id",
  protect,
  authorize("organizer", "admin"),
  uploadEventImage.single("image"),
  validateUpdateEvent,
  updateEvent,
);
router.delete("/:id", protect, authorize("organizer", "admin"), deleteEvent);

router.get("/:idOrSlug", getEvent);

export default router;
