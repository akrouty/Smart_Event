import asyncHandler from "../utils/asyncHandler.js";
import * as notificationService from "../services/notification.service.js";

export const getMyNotifications = asyncHandler(async (req, res) => {
  const data = await notificationService.getMyNotifications(req.user, req.query);
  res.status(200).json({ success: true, message: "Notifications fetched successfully", data });
});

export const markAsRead = asyncHandler(async (req, res) => {
  const notification = await notificationService.markAsRead(req.params.id, req.user);
  res.status(200).json({ success: true, message: "Notification marked as read", data: { notification } });
});

export const markAllAsRead = asyncHandler(async (req, res) => {
  const data = await notificationService.markAllAsRead(req.user);
  res.status(200).json({ success: true, message: "All notifications marked as read", data });
});
