import Notification from "../models/Notification.js";
import { emitToUser } from "../socket/socket.js";
import ApiError from "../utils/ApiError.js";

export const createNotification = async (payload) => {
  if (!payload?.user) return null;
  const notification = await Notification.create(payload);
  emitToUser(payload.user, "notification:new", notification);
  return notification;
};

export const getMyNotifications = async (user, query = {}) => {
  const limit = Math.min(Math.max(Number(query.limit) || 20, 1), 100);
  const notifications = await Notification.find({ user: user._id }).sort({ createdAt: -1 }).limit(limit);
  const unreadCount = await Notification.countDocuments({ user: user._id, isRead: false });
  return { notifications, unreadCount };
};

export const markAsRead = async (id, user) => {
  const notification = await Notification.findOneAndUpdate(
    { _id: id, user: user._id },
    { $set: { isRead: true } },
    { new: true },
  );
  if (!notification) throw new ApiError(404, "Notification not found");
  return notification;
};

export const markAllAsRead = async (user) => {
  const result = await Notification.updateMany(
    { user: user._id, isRead: false },
    { $set: { isRead: true } },
  );

  return { modifiedCount: result.modifiedCount || 0 };
};
