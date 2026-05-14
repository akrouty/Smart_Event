import express from "express";
import { addFavorite, checkFavorite, getMyFavorites, removeFavorite } from "../controllers/favorite.controller.js";
import { protect } from "../middleware/auth.middleware.js";

const router = express.Router();

router.use(protect);

router.get("/me", getMyFavorites);
router.get("/check/:eventId", checkFavorite);
router.post("/:eventId", addFavorite);
router.delete("/:eventId", removeFavorite);

export default router;
