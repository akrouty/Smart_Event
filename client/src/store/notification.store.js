import { create } from "zustand";
import { notificationService } from "../services/notification.service";
import { connectSocket, disconnectSocket } from "../services/socket.service";

export const useNotificationStore = create((set, get) => ({
  notifications: [],
  unreadCount: 0,
  isLoading: false,
  socketConnected: false,

  loadNotifications: async () => {
    set({ isLoading: true });
    try {
      const response = await notificationService.getMyNotifications({ limit: 20 });
      set({
        notifications: response.data?.notifications || [],
        unreadCount: response.data?.unreadCount || 0,
        isLoading: false,
      });
    } catch (error) {
      set({ isLoading: false });
    }
  },

  fetchNotifications: async () => get().loadNotifications(),

  connect: () => {
    if (get().socketConnected) return;
    const socket = connectSocket();
    if (!socket) return;
    socket.off("notification:new");
    socket.on("notification:new", (notification) => {
      set((state) => ({
        notifications: [notification, ...state.notifications].slice(0, 20),
        unreadCount: state.unreadCount + 1,
      }));
    });
    set({ socketConnected: true });
  },

  disconnect: () => {
    disconnectSocket();
    set({ socketConnected: false, notifications: [], unreadCount: 0 });
  },

  markAsRead: async (id) => {
    await notificationService.markAsRead(id);
    set((state) => ({
      notifications: state.notifications.map((item) => (item._id === id ? { ...item, isRead: true } : item)),
      unreadCount: Math.max(state.unreadCount - 1, 0),
    }));
  },

  markAllAsRead: async () => {
    const previous = get();
    const unreadBefore = previous.unreadCount;
    set((state) => ({
      notifications: state.notifications.map((item) => ({ ...item, isRead: true })),
      unreadCount: 0,
    }));
    try {
      const response = await notificationService.markAllAsRead();
      return response;
    } catch (error) {
      set({
        notifications: previous.notifications,
        unreadCount: unreadBefore,
      });
      throw error;
    }
  },
}));
