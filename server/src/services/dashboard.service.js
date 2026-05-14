import mongoose from "mongoose";
import Booking from "../models/Booking.js";
import Category from "../models/Category.js";
import Event from "../models/Event.js";
import User from "../models/User.js";

const activeStatuses = ["confirmed", "checked_in"];

const monthAggregation = (match = {}) => [
  { $match: { status: { $in: activeStatuses }, ...match } },
  {
    $group: {
      _id: { year: { $year: "$createdAt" }, month: { $month: "$createdAt" } },
      revenue: { $sum: "$totalPrice" },
      bookings: { $sum: 1 },
      tickets: { $sum: "$quantity" },
    },
  },
  { $sort: { "_id.year": 1, "_id.month": 1 } },
  {
    $project: {
      _id: 0,
      month: {
        $concat: [
          { $toString: "$_id.year" },
          "-",
          {
            $cond: [
              { $lt: ["$_id.month", 10] },
              { $concat: ["0", { $toString: "$_id.month" }] },
              { $toString: "$_id.month" },
            ],
          },
        ],
      },
      revenue: 1,
      bookings: 1,
      tickets: 1,
    },
  },
];

const statusAggregation = (match = {}) => [
  { $match: match },
  { $group: { _id: "$status", count: { $sum: 1 } } },
  { $project: { _id: 0, status: "$_id", count: 1 } },
  { $sort: { status: 1 } },
];

const topEventsAggregation = (match = {}) => [
  { $match: { status: { $in: activeStatuses }, ...match } },
  {
    $group: {
      _id: "$event",
      title: { $first: "$eventSnapshot.title" },
      ticketsSold: { $sum: "$quantity" },
      revenue: { $sum: "$totalPrice" },
    },
  },
  { $sort: { revenue: -1, ticketsSold: -1 } },
  { $limit: 5 },
  { $project: { _id: 0, event: "$_id", title: 1, ticketsSold: 1, revenue: 1 } },
];

export const getUserDashboard = async (user) => {
  const now = new Date();
  const base = { user: user._id };
  const [totalBookings, activeTickets, cancelledBookings, checkedInTickets, upcomingBookings, recentBookings] =
    await Promise.all([
      Booking.countDocuments(base),
      Booking.countDocuments({ ...base, status: "confirmed" }),
      Booking.countDocuments({ ...base, status: "cancelled" }),
      Booking.countDocuments({ ...base, status: "checked_in" }),
      Booking.countDocuments({ ...base, status: "confirmed", "eventSnapshot.date": { $gte: now } }),
      Booking.find(base).sort({ createdAt: -1 }).limit(5).populate("event", "title slug image"),
    ]);

  return { totalBookings, activeTickets, cancelledBookings, checkedInTickets, upcomingBookings, recentBookings };
};

export const getOrganizerDashboard = async (user) => {
  const organizerId = user._id;
  const eventMatch = { organizer: organizerId };
  const bookingMatch = { organizer: organizerId };

  const [
    totalEvents,
    publishedEvents,
    draftEvents,
    totalBookings,
    totals,
    upcomingEvents,
    topEvents,
    recentBookings,
    revenueByMonth,
    bookingsByStatus,
  ] = await Promise.all([
    Event.countDocuments(eventMatch),
    Event.countDocuments({ ...eventMatch, status: "published" }),
    Event.countDocuments({ ...eventMatch, status: "draft" }),
    Booking.countDocuments(bookingMatch),
    Booking.aggregate([
      { $match: { ...bookingMatch, status: { $in: activeStatuses } } },
      { $group: { _id: null, totalTicketsSold: { $sum: "$quantity" }, totalRevenue: { $sum: "$totalPrice" } } },
    ]),
    Event.find({ ...eventMatch, startDate: { $gte: new Date() } }).sort({ startDate: 1 }).limit(5).populate("category", "name"),
    Booking.aggregate(topEventsAggregation(bookingMatch)),
    Booking.find(bookingMatch).sort({ createdAt: -1 }).limit(5).populate("user", "name email").populate("event", "title slug"),
    Booking.aggregate(monthAggregation(bookingMatch)),
    Booking.aggregate(statusAggregation(bookingMatch)),
  ]);

  return {
    totalEvents,
    publishedEvents,
    draftEvents,
    totalBookings,
    totalTicketsSold: totals[0]?.totalTicketsSold || 0,
    totalRevenue: totals[0]?.totalRevenue || 0,
    upcomingEvents,
    topEvents,
    recentBookings,
    revenueByMonth,
    bookingsByStatus,
  };
};

export const getAdminDashboard = async () => {
  const [
    totalUsers,
    totalOrganizers,
    totalAdmins,
    totalEvents,
    publishedEvents,
    draftEvents,
    totalBookings,
    totals,
    recentUsers,
    recentEvents,
    recentBookings,
    revenueByMonth,
    bookingsByStatus,
    eventsByCategory,
    topOrganizers,
    topEvents,
  ] = await Promise.all([
    User.countDocuments({ role: "user" }),
    User.countDocuments({ role: "organizer" }),
    User.countDocuments({ role: "admin" }),
    Event.countDocuments(),
    Event.countDocuments({ status: "published" }),
    Event.countDocuments({ status: "draft" }),
    Booking.countDocuments(),
    Booking.aggregate([
      { $match: { status: { $in: activeStatuses } } },
      { $group: { _id: null, totalTicketsSold: { $sum: "$quantity" }, totalRevenue: { $sum: "$totalPrice" } } },
    ]),
    User.find().sort({ createdAt: -1 }).limit(5).select("name email role createdAt"),
    Event.find().sort({ createdAt: -1 }).limit(5).populate("category", "name").populate("organizer", "name email"),
    Booking.find().sort({ createdAt: -1 }).limit(5).populate("user", "name email").populate("event", "title slug"),
    Booking.aggregate(monthAggregation()),
    Booking.aggregate(statusAggregation()),
    Event.aggregate([
      { $group: { _id: "$category", count: { $sum: 1 } } },
      { $lookup: { from: Category.collection.name, localField: "_id", foreignField: "_id", as: "category" } },
      { $unwind: { path: "$category", preserveNullAndEmptyArrays: true } },
      { $project: { _id: 0, category: { $ifNull: ["$category.name", "Uncategorized"] }, count: 1 } },
      { $sort: { count: -1 } },
    ]),
    Booking.aggregate([
      { $match: { status: { $in: activeStatuses } } },
      { $group: { _id: "$organizer", bookings: { $sum: 1 }, revenue: { $sum: "$totalPrice" }, ticketsSold: { $sum: "$quantity" } } },
      { $sort: { revenue: -1 } },
      { $limit: 5 },
      { $lookup: { from: User.collection.name, localField: "_id", foreignField: "_id", as: "organizer" } },
      { $unwind: { path: "$organizer", preserveNullAndEmptyArrays: true } },
      { $project: { _id: 0, organizer: { $ifNull: ["$organizer.name", "Unknown"] }, bookings: 1, revenue: 1, ticketsSold: 1 } },
    ]),
    Booking.aggregate(topEventsAggregation()),
  ]);

  return {
    totalUsers,
    totalOrganizers,
    totalAdmins,
    totalEvents,
    publishedEvents,
    draftEvents,
    totalBookings,
    totalTicketsSold: totals[0]?.totalTicketsSold || 0,
    totalRevenue: totals[0]?.totalRevenue || 0,
    recentUsers,
    recentEvents,
    recentBookings,
    revenueByMonth,
    bookingsByStatus,
    eventsByCategory,
    topOrganizers,
    topEvents,
  };
};
