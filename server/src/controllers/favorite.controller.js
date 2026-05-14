import asyncHandler from "../utils/asyncHandler.js";
import * as favoriteService from "../services/favorite.service.js";

export const getMyFavorites = asyncHandler(async (req, res) => {
  const favorites = await favoriteService.getMyFavorites(req.user);
  res.status(200).json({
    success: true,
    message: "Favorites fetched successfully",
    data: { favorites },
  });
});

export const addFavorite = asyncHandler(async (req, res) => {
  const favorite = await favoriteService.addFavorite(req.params.eventId, req.user);
  res.status(201).json({
    success: true,
    message: "Event added to favorites",
    data: { favorite },
  });
});

export const removeFavorite = asyncHandler(async (req, res) => {
  await favoriteService.removeFavorite(req.params.eventId, req.user);
  res.status(200).json({
    success: true,
    message: "Event removed from favorites",
    data: null,
  });
});

export const checkFavorite = asyncHandler(async (req, res) => {
  const isFavorite = await favoriteService.checkFavorite(req.params.eventId, req.user);
  res.status(200).json({
    success: true,
    message: "Favorite status fetched successfully",
    data: { isFavorite },
  });
});
