import mongoose from "mongoose";
import Event from "../models/Event.js";
import Favorite from "../models/Favorite.js";
import ApiError from "../utils/ApiError.js";

const ensureEventId = (eventId) => {
  if (!mongoose.Types.ObjectId.isValid(eventId)) {
    throw new ApiError(400, "Invalid event id");
  }
};

const populateFavorite = (query) =>
  query.populate({
    path: "event",
    populate: [
      { path: "category", select: "name slug icon" },
      { path: "organizer", select: "name email" },
    ],
  });

export const getMyFavorites = async (user) => {
  return populateFavorite(Favorite.find({ user: user._id }).sort({ createdAt: -1 }));
};

export const addFavorite = async (eventId, user) => {
  ensureEventId(eventId);
  const event = await Event.findById(eventId);
  if (!event) throw new ApiError(404, "Event not found");

  try {
    const favorite = await Favorite.create({ user: user._id, event: eventId });
    return populateFavorite(Favorite.findById(favorite._id));
  } catch (error) {
    if (error.code === 11000) {
      throw new ApiError(400, "Event is already in favorites");
    }
    throw error;
  }
};

export const removeFavorite = async (eventId, user) => {
  ensureEventId(eventId);
  const favorite = await Favorite.findOneAndDelete({ user: user._id, event: eventId });
  if (!favorite) throw new ApiError(404, "Favorite not found");
  return favorite;
};

export const checkFavorite = async (eventId, user) => {
  ensureEventId(eventId);
  const favorite = await Favorite.exists({ user: user._id, event: eventId });
  return Boolean(favorite);
};
