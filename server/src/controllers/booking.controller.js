import asyncHandler from "../utils/asyncHandler.js";
import * as bookingService from "../services/booking.service.js";

export const createBooking = asyncHandler(async (req, res) => {
  const booking = await bookingService.createBooking(req.body, req.user);

  res.status(201).json({
    success: true,
    message: "Booking confirmed successfully",
    data: { booking },
  });
});

export const getMyBookings = asyncHandler(async (req, res) => {
  const result = await bookingService.getMyBookings(req.user, req.query);

  res.status(200).json({
    success: true,
    message: "Bookings fetched successfully",
    data: result,
  });
});

export const getBooking = asyncHandler(async (req, res) => {
  const booking = await bookingService.getBookingById(req.params.id, req.user);

  res.status(200).json({
    success: true,
    message: "Booking fetched successfully",
    data: { booking },
  });
});

export const cancelBooking = asyncHandler(async (req, res) => {
  const booking = await bookingService.cancelBooking(req.params.id, req.user);

  res.status(200).json({
    success: true,
    message: "Booking cancelled successfully",
    data: { booking },
  });
});

export const getEventBookings = asyncHandler(async (req, res) => {
  const result = await bookingService.getEventBookings(req.params.eventId, req.user, req.query);

  res.status(200).json({
    success: true,
    message: "Event bookings fetched successfully",
    data: result,
  });
});

export const getAdminBookings = asyncHandler(async (req, res) => {
  const result = await bookingService.getAdminBookings(req.query);

  res.status(200).json({
    success: true,
    message: "Admin bookings fetched successfully",
    data: result,
  });
});

export const updateBookingStatus = asyncHandler(async (req, res) => {
  const booking = await bookingService.updateBookingStatus(req.params.id, req.body.status, req.user);

  res.status(200).json({
    success: true,
    message: "Booking status updated successfully",
    data: { booking },
  });
});
