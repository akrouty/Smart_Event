import api from "./api";

export const favoriteService = {
  getMyFavorites: async () => {
    const response = await api.get("/favorites/me");
    return response.data;
  },
  addFavorite: async (eventId) => {
    const response = await api.post(`/favorites/${eventId}`);
    return response.data;
  },
  removeFavorite: async (eventId) => {
    const response = await api.delete(`/favorites/${eventId}`);
    return response.data;
  },
  checkFavorite: async (eventId) => {
    const response = await api.get(`/favorites/check/${eventId}`);
    return response.data;
  },
};
