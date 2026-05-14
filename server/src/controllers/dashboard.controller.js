import asyncHandler from "../utils/asyncHandler.js";
import * as dashboardService from "../services/dashboard.service.js";

export const getUserDashboard = asyncHandler(async (req, res) => {
  const dashboard = await dashboardService.getUserDashboard(req.user);
  res.status(200).json({ success: true, message: "User dashboard fetched successfully", data: { dashboard } });
});

export const getOrganizerDashboard = asyncHandler(async (req, res) => {
  const dashboard = await dashboardService.getOrganizerDashboard(req.user);
  res.status(200).json({ success: true, message: "Organizer dashboard fetched successfully", data: { dashboard } });
});

export const getAdminDashboard = asyncHandler(async (req, res) => {
  const dashboard = await dashboardService.getAdminDashboard();
  res.status(200).json({ success: true, message: "Admin dashboard fetched successfully", data: { dashboard } });
});
