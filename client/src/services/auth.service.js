import api from "./api";

export const authService = {
  async register(payload) {
    const { data } = await api.post("/auth/register", payload);
    return data;
  },

  async login(payload) {
    const { data } = await api.post("/auth/login", payload);
    return data;
  },

  async getMe() {
    const { data } = await api.get("/auth/me");
    return data;
  },

  async verifyEmail(token) {
    const { data } = await api.get(`/auth/verify-email/${token}`);
    return data;
  },

  async resendVerification() {
    const { data } = await api.post("/auth/resend-verification");
    return data;
  },
};
