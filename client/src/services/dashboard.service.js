import api from "./api";

export const dashboardService = {
  getUserDashboard: async () => {
    const response = await api.get("/dashboard/user");
    return response.data;
  },
  getOrganizerDashboard: async () => {
    const response = await api.get("/dashboard/organizer");
    return response.data;
  },
  getAdminDashboard: async () => {
    const response = await api.get("/dashboard/admin");
    return response.data;
  },
};
