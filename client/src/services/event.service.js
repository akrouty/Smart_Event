import api from "./api";

export const eventService = {
  getEvents: async (params = {}) => {
    const response = await api.get("/events", { params });
    return response.data;
  },

  getEvent: async (idOrSlug) => {
    const response = await api.get(`/events/${idOrSlug}`);
    return response.data;
  },

  createEvent: async (formData) => {
    const response = await api.post("/events", formData);
    return response.data;
  },

  updateEvent: async (id, formData) => {
    const response = await api.patch(`/events/${id}`, formData);
    return response.data;
  },

  deleteEvent: async (id) => {
    const response = await api.delete(`/events/${id}`);
    return response.data;
  },

  getMyEvents: async (params = {}) => {
    const response = await api.get("/events/organizer/my-events", { params });
    return response.data;
  },

  getAdminEvents: async (params = {}) => {
    const response = await api.get("/events/admin/all", { params });
    return response.data;
  },

  updateEventStatus: async (id, status) => {
    const response = await api.patch(`/events/${id}/status`, { status });
    return response.data;
  },

  toggleFeatured: async (id) => {
    const response = await api.patch(`/events/${id}/featured`);
    return response.data;
  },
};
