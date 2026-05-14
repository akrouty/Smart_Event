import express from "express";
import { getAdminDashboard, getOrganizerDashboard, getUserDashboard } from "../controllers/dashboard.controller.js";
import { protect } from "../middleware/auth.middleware.js";
import { authorize } from "../middleware/role.middleware.js";

const router = express.Router();

router.get("/user", protect, getUserDashboard);
router.get("/organizer", protect, authorize("organizer", "admin"), getOrganizerDashboard);
router.get("/admin", protect, authorize("admin"), getAdminDashboard);

export default router;
