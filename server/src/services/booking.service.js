import mongoose from "mongoose";
import Booking from "../models/Booking.js";
import Event from "../models/Event.js";
import ApiError from "../utils/ApiError.js";
import { createQrPayload } from "../utils/createQrPayload.js";
import { generateTicketCode } from "../utils/generateTicketCode.js";
import { createNotification } from "./notification.service.js";

const validStatuses = ["confirmed", "cancelled", "checked_in"];

const populateBooking = (query) =>
  query
    .populate("user", "name email role")
    .populate("event", "title slug image startDate startTime status category organizer")
    .populate("organizer", "name email");

const buildBookingFilter = (query = {}, base = {}) => {
  const filter = { ...base };

  if (query.status) filter.status = query.status;
  if (query.event) filter.event = query.event;
  if (query.user) filter.user = query.user;

  if (query.startDate !== undefined || query.endDate !== undefined) {
    filter.createdAt = {};
    if (query.startDate !== undefined) filter.createdAt.$gte = new Date(query.startDate);
    if (query.endDate !== undefined) filter.createdAt.$lte = new Date(query.endDate);
  }

  return filter;
};

const paginateBookings = async (filter, query = {}) => {
  const page = Math.max(Number(query.page) || 1, 1);
  const limit = Math.min(Math.max(Number(query.limit) || 10, 1), 100);
  const skip = (page - 1) * limit;

  const [bookings, total] = await Promise.all([
    populateBooking(Booking.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit)),
    Booking.countDocuments(filter),
  ]);

  const totalPages = Math.ceil(total / limit) || 1;

  return {
    bookings,
    pagination: {
      page,
      limit,
      total,
      totalPages,
      hasNextPage: page < totalPages,
      hasPrevPage: page > 1,
    },
  };
};

const ensureObjectId = (id, label) => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, `Invalid ${label}`);
  }
};

const buildEventSnapshot = (event) => ({
  title: event.title,
  slug: event.slug,
  date: event.startDate,
  startTime: event.startTime || "",
  location: {
    venue: event.location?.venue || "",
    city: event.location?.city || "",
    country: event.location?.country || "",
    address: event.location?.address || "",
  },
  priceAtBooking: event.price,
  image: event.image || "",
});

const generateUniqueTicketCode = async () => {
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const ticketCode = generateTicketCode();
    const exists = await Booking.exists({ ticketCode });
    if (!exists) return ticketCode;
  }

  throw new ApiError(500, "Unable to generate ticket code");
};

const canAccessBooking = (booking, user) => {
  if (user.role === "admin") return true;
  if (booking.user?._id?.toString?.() === user._id.toString() || booking.user?.toString?.() === user._id.toString()) {
    return true;
  }
  return booking.organizer?._id?.toString?.() === user._id.toString() || booking.organizer?.toString?.() === user._id.toString();
};

const decrementBookedTickets = async (eventId, quantity) => {
  await Event.findByIdAndUpdate(eventId, {
    $inc: { bookedTickets: -Math.max(Number(quantity) || 0, 0) },
  });
  await Event.updateOne(
    { _id: eventId, bookedTickets: { $lt: 0 } },
    { $set: { bookedTickets: 0 } },
  );
};

const safeCreateNotifications = async (notifications) => {
  try {
    await Promise.all(notifications.map((notification) => createNotification(notification)));
  } catch (error) {
    console.error("Notification creation failed:", error.message);
  }
};

export const createBooking = async (payload, user) => {
  if (user.provider === "local" && user.isEmailVerified === false) {
    throw new ApiError(403, "Please verify your email before booking tickets");
  }

  ensureObjectId(payload.event, "event");

  const quantity = Number(payload.quantity);
  if (!Number.isInteger(quantity) || quantity < 1) {
    throw new ApiError(400, "Quantity must be at least 1");
  }

  const existingEvent = await Event.findById(payload.event);
  if (!existingEvent) {
    throw new ApiError(404, "Event not found");
  }

  if (existingEvent.organizer.toString() === user._id.toString()) {
    throw new ApiError(400, "You cannot book your own event");
  }

  const now = new Date();
  if (existingEvent.startDate < now) {
    throw new ApiError(400, "Cannot book a past event");
  }

  const updatedEvent = await Event.findOneAndUpdate(
    {
      _id: existingEvent._id,
      status: "published",
      startDate: { $gte: now },
      organizer: { $ne: user._id },
      $expr: { $lte: [{ $add: ["$bookedTickets", quantity] }, "$capacity"] },
    },
    { $inc: { bookedTickets: quantity } },
    { new: true, runValidators: true },
  );

  if (!updatedEvent) {
    const availableTickets = Math.max(existingEvent.capacity - existingEvent.bookedTickets, 0);
    if (existingEvent.status !== "published") {
      throw new ApiError(400, "Only published events can be booked");
    }
    if (quantity > availableTickets) {
      throw new ApiError(400, "Not enough tickets available");
    }
    throw new ApiError(400, "Unable to book this event");
  }

  try {
    const ticketCode = await generateUniqueTicketCode();
    const totalPrice = updatedEvent.price * quantity;

    const booking = await Booking.create({
      user: user._id,
      event: updatedEvent._id,
      organizer: updatedEvent.organizer,
      quantity,
      totalPrice,
      ticketCode,
      qrCodeData: JSON.stringify({ pending: true }),
      eventSnapshot: buildEventSnapshot(updatedEvent),
      attendee: {
        name: user.name || "",
        email: user.email || "",
      },
    });

    booking.qrCodeData = createQrPayload({
      bookingId: booking._id,
      ticketCode,
      userId: user._id,
      eventId: updatedEvent._id,
      eventTitle: updatedEvent.title,
    });
    await booking.save();

    await safeCreateNotifications([
      {
        user: user._id,
        title: "Your booking is confirmed",
        message: `Your reservation for ${updatedEvent.title} is ready.`,
        type: "booking",
        link: "/user/tickets",
      },
      {
        user: updatedEvent.organizer,
        title: "New booking for your event",
        message: `${user.name || user.email} booked ${quantity} ticket(s) for ${updatedEvent.title}.`,
        type: "booking",
        link: `/organizer/events/${updatedEvent._id}/bookings`,
      },
    ]);

    return populateBooking(Booking.findById(booking._id));
  } catch (error) {
    await decrementBookedTickets(updatedEvent._id, quantity);
    throw error;
  }
};

export const getMyBookings = async (user, query) => {
  const filter = buildBookingFilter(query, { user: user._id });
  return paginateBookings(filter, query);
};

export const getBookingById = async (id, user) => {
  ensureObjectId(id, "booking");
  const booking = await populateBooking(Booking.findById(id));

  if (!booking) {
    throw new ApiError(404, "Booking not found");
  }

  if (!canAccessBooking(booking, user)) {
    throw new ApiError(403, "You do not have permission to view this booking");
  }

  return booking;
};

export const cancelBooking = async (id, user) => {
  ensureObjectId(id, "booking");
  const booking = await Booking.findById(id);

  if (!booking) {
    throw new ApiError(404, "Booking not found");
  }

  if (!canAccessBooking(booking, user)) {
    throw new ApiError(403, "You do not have permission to cancel this booking");
  }

  if (booking.status === "checked_in") {
    throw new ApiError(400, "Cannot cancel a checked-in booking");
  }

  if (booking.status !== "confirmed") {
    throw new ApiError(400, "Only confirmed bookings can be cancelled");
  }

  booking.status = "cancelled";
  booking.cancelledAt = new Date();
  await booking.save();
  await decrementBookedTickets(booking.event, booking.quantity);

  await safeCreateNotifications([
    {
      user: booking.user,
      title: "Booking cancelled",
      message: "Your booking has been cancelled.",
      type: "booking",
      link: "/user/bookings",
    },
    {
      user: booking.organizer,
      title: "Booking cancelled",
      message: "A booking for your event was cancelled.",
      type: "booking",
      link: `/organizer/events/${booking.event}/bookings`,
    },
  ]);

  return populateBooking(Booking.findById(booking._id));
};

export const getEventBookings = async (eventId, user, query) => {
  ensureObjectId(eventId, "event");
  const event = await Event.findById(eventId);

  if (!event) {
    throw new ApiError(404, "Event not found");
  }

  if (user.role !== "admin" && event.organizer.toString() !== user._id.toString()) {
    throw new ApiError(403, "You do not have permission to view bookings for this event");
  }

  const filter = buildBookingFilter(query, { event: eventId });
  return paginateBookings(filter, query);
};

export const getAdminBookings = async (query) => {
  const filter = buildBookingFilter(query);
  return paginateBookings(filter, query);
};

export const updateBookingStatus = async (id, status, user) => {
  ensureObjectId(id, "booking");

  if (!validStatuses.includes(status)) {
    throw new ApiError(400, "Invalid booking status");
  }

  const booking = await Booking.findById(id);
  if (!booking) {
    throw new ApiError(404, "Booking not found");
  }

  if (user.role !== "admin" && booking.organizer.toString() !== user._id.toString()) {
    throw new ApiError(403, "You do not have permission to update this booking");
  }

  if (user.role !== "admin" && status !== "checked_in") {
    throw new ApiError(403, "Organizers can only mark bookings as checked in");
  }

  if (booking.status === status) {
    return populateBooking(Booking.findById(booking._id));
  }

  if (booking.status === "cancelled" && status !== "cancelled") {
    throw new ApiError(400, "Cancelled bookings cannot be reactivated");
  }

  if (booking.status === "checked_in" && status === "cancelled") {
    throw new ApiError(400, "Cannot cancel a checked-in booking");
  }

  if (booking.status === "confirmed" && status === "cancelled") {
    booking.cancelledAt = new Date();
    await decrementBookedTickets(booking.event, booking.quantity);
  }

  if (status === "checked_in") {
    booking.checkedInAt = new Date();
    await safeCreateNotifications([
      {
        user: booking.user,
        title: "Ticket checked in",
        message: "Your ticket has been checked in.",
        type: "booking",
        link: "/user/tickets",
      },
    ]);
  }

  booking.status = status;
  await booking.save();

  return populateBooking(Booking.findById(booking._id));
};
