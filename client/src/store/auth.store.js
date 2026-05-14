import { create } from "zustand";
import { authService } from "../services/auth.service";
import { TOKEN_KEY } from "../services/api";

const getStoredToken = () => localStorage.getItem(TOKEN_KEY);
const getAuthPayload = (response) => ({
  token: response?.token,
  user: response?.data?.user,
});
const getDashboardPath = (role) => `/${role || "user"}/dashboard`;

export const useAuthStore = create((set) => ({
  user: null,
  token: getStoredToken(),
  isAuthenticated: Boolean(getStoredToken()),
  isLoading: false,
  isHydrating: Boolean(getStoredToken()),

  register: async (payload) => {
    set({ isLoading: true });
    try {
      const response = await authService.register(payload);
      const { token, user } = getAuthPayload(response);
      localStorage.setItem(TOKEN_KEY, token);
      set({
        user,
        token,
        isAuthenticated: true,
        isLoading: false,
        isHydrating: false,
      });
      return user;
    } catch (error) {
      set({ isLoading: false });
      throw error;
    }
  },

  login: async (payload) => {
    set({ isLoading: true });
    try {
      const response = await authService.login(payload);
      const { token, user } = getAuthPayload(response);
      localStorage.setItem(TOKEN_KEY, token);
      set({
        user,
        token,
        isAuthenticated: true,
        isLoading: false,
        isHydrating: false,
      });
      return user;
    } catch (error) {
      set({ isLoading: false });
      throw error;
    }
  },

  logout: () => {
    localStorage.removeItem(TOKEN_KEY);
    set({
      user: null,
      token: null,
      isAuthenticated: false,
      isLoading: false,
      isHydrating: false,
    });
  },

  setTokenAndLoadUser: async (token) => {
    localStorage.setItem(TOKEN_KEY, token);
    set({ token, isAuthenticated: true, isHydrating: true });
    return useAuthStore.getState().loadCurrentUser();
  },

  loadCurrentUser: async () => {
    const token = getStoredToken();
    if (!token) {
      set({ user: null, token: null, isAuthenticated: false, isHydrating: false });
      return null;
    }

    set({ isHydrating: true });
    try {
      const response = await authService.getMe();
      set({
        user: response.data.user,
        token,
        isAuthenticated: true,
        isHydrating: false,
      });
      return response.data.user;
    } catch (error) {
      localStorage.removeItem(TOKEN_KEY);
      set({ user: null, token: null, isAuthenticated: false, isLoading: false, isHydrating: false });
      throw error;
    }
  },

  getDashboardPath,
}));

window.addEventListener("auth:unauthorized", () => {
  useAuthStore.getState().logout();
});
