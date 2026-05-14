import asyncHandler from "../utils/asyncHandler.js";
import * as eventService from "../services/event.service.js";
import { getEventImagePublicPath } from "../middleware/upload.middleware.js";

const bodyWithImage = (req) => ({
  ...req.body,
  ...(req.file ? { image: getEventImagePublicPath(req.file) } : {}),
});

export const createEvent = asyncHandler(async (req, res) => {
  const event = await eventService.createEvent(bodyWithImage(req), req.user);

  res.status(201).json({
    success: true,
    message: "Event created successfully",
    data: { event },
  });
});

export const getEvents = asyncHandler(async (req, res) => {
  const result = await eventService.getPublicEvents(req.query);

  res.status(200).json({
    success: true,
    message: "Events fetched successfully",
    data: result,
  });
});

export const getEvent = asyncHandler(async (req, res) => {
  const event = await eventService.getEventByIdOrSlug(req.params.idOrSlug);
  await eventService.incrementEventViews(event._id);

  res.status(200).json({
    success: true,
    message: "Event fetched successfully",
    data: { event },
  });
});

export const updateEvent = asyncHandler(async (req, res) => {
  const event = await eventService.updateEvent(req.params.id, bodyWithImage(req), req.user);

  res.status(200).json({
    success: true,
    message: "Event updated successfully",
    data: { event },
  });
});

export const deleteEvent = asyncHandler(async (req, res) => {
  await eventService.deleteEvent(req.params.id, req.user);

  res.status(200).json({
    success: true,
    message: "Event deleted successfully",
    data: null,
  });
});

export const getMyEvents = asyncHandler(async (req, res) => {
  const result = await eventService.getOrganizerEvents(req.user, req.query);

  res.status(200).json({
    success: true,
    message: "Organizer events fetched successfully",
    data: result,
  });
});

export const getAdminEvents = asyncHandler(async (req, res) => {
  const result = await eventService.getAdminEvents(req.query);

  res.status(200).json({
    success: true,
    message: "Admin events fetched successfully",
    data: result,
  });
});

export const updateEventStatus = asyncHandler(async (req, res) => {
  const event = await eventService.updateEventStatus(req.params.id, req.body.status);

  res.status(200).json({
    success: true,
    message: "Event status updated successfully",
    data: { event },
  });
});

export const toggleFeatured = asyncHandler(async (req, res) => {
  const event = await eventService.toggleFeatured(req.params.id);

  res.status(200).json({
    success: true,
    message: "Event featured status updated successfully",
    data: { event },
  });
});
