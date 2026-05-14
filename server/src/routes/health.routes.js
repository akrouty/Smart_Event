import express from "express";
import env from "../config/env.js";

const router = express.Router();

router.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Smart Event API is running",
    environment: env.NODE_ENV,
    timestamp: new Date().toISOString(),
  });
});

export default router;
