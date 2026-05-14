import api from "./api";

export const bookingService = {
  createBooking: async (payload) => {
    const response = await api.post("/bookings", payload);
    return response.data;
  },

  getMyBookings: async (params = {}) => {
    const response = await api.get("/bookings/me", { params });
    return response.data;
  },

  getBooking: async (id) => {
    const response = await api.get(`/bookings/${id}`);
    return response.data;
  },

  cancelBooking: async (id) => {
    const response = await api.patch(`/bookings/${id}/cancel`);
    return response.data;
  },

  getEventBookings: async (eventId, params = {}) => {
    const response = await api.get(`/bookings/event/${eventId}`, { params });
    return response.data;
  },

  getAdminBookings: async (params = {}) => {
    const response = await api.get("/bookings/admin/all", { params });
    return response.data;
  },

  updateBookingStatus: async (id, status) => {
    const response = await api.patch(`/bookings/${id}/status`, { status });
    return response.data;
  },
};
