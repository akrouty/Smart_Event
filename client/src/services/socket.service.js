import { io } from "socket.io-client";
import { TOKEN_KEY } from "./api";

const apiOrigin = (import.meta.env.VITE_API_URL || "http://localhost:5000/api").replace(/\/api\/?$/, "");
let socket;

export const connectSocket = () => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (!token) return null;
  if (socket?.connected) return socket;

  socket = io(apiOrigin, {
    auth: { token },
    transports: ["websocket", "polling"],
  });

  return socket;
};

export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
};
