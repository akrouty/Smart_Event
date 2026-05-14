import app from "./app.js";
import env from "./config/env.js";
import connectDB from "./config/db.js";
import { initSocket } from "./socket/socket.js";

const startServer = async () => {
  try {
    await connectDB();

    const server = app.listen(env.PORT, () => {
      console.log(`Server running in ${env.NODE_ENV} mode on port ${env.PORT}`);
    });
    initSocket(server);

    process.on("unhandledRejection", (error) => {
      console.error("Unhandled Rejection:");
      console.error(error.message);

      server.close(() => {
        process.exit(1);
      });
    });

    process.on("uncaughtException", (error) => {
      console.error("Uncaught Exception:");
      console.error(error.message);

      server.close(() => {
        process.exit(1);
      });
    });
  } catch (error) {
    console.error("Failed to start server:");
    console.error(error.message);
    process.exit(1);
  }
};

startServer();
