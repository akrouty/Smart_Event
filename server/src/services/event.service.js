import mongoose from "mongoose";
import Category from "../models/Category.js";
import Event from "../models/Event.js";
import ApiError from "../utils/ApiError.js";
import { generateUniqueSlug } from "../utils/generateSlug.js";
import { createNotification } from "./notification.service.js";

const validStatuses = ["draft", "published", "cancelled", "completed", "pending_approval", "rejected"];

const populateEvent = (query) =>
  query
    .populate("category", "name slug icon")
    .populate("organizer", "name email avatar");

const normalizeBoolean = (value) => {
  if (value === true || value === "true") return true;
  if (value === false || value === "false") return false;
  return undefined;
};

const normalizeTags = (tags) => {
  if (!tags) return [];
  if (Array.isArray(tags)) return tags.map((tag) => String(tag).trim()).filter(Boolean);

  return String(tags)
    .split(",")
    .map((tag) => tag.trim())
    .filter(Boolean);
};

const normalizeImagePath = (image) => {
  if (!image) return "";
  const value = String(image).trim();
  if (!value) return "";
  if (value.includes("\\") || /^[a-zA-Z]:\//.test(value)) return "";
  if (value.startsWith("/uploads/events/")) return value;
  if (/^https?:\/\//i.test(value)) return value;
  return "";
};

const buildEventPayload = async (payload, options = {}) => {
  const { existingEvent } = options;
  const data = {};

  if (payload.title !== undefined) data.title = payload.title.trim();
  if (payload.description !== undefined) data.description = payload.description;
  if (payload.shortDescription !== undefined) data.shortDescription = payload.shortDescription;
  if (payload.category !== undefined) {
    if (!mongoose.Types.ObjectId.isValid(payload.category)) {
      throw new ApiError(400, "Invalid category");
    }

    const categoryExists = await Category.exists({ _id: payload.category, isActive: true });
    if (!categoryExists) {
      throw new ApiError(404, "Category not found");
    }

    data.category = payload.category;
  }

  const locationKeys = ["venue", "city", "country", "address"];
  const hasLocation = locationKeys.some((key) => payload[key] !== undefined || payload.location?.[key] !== undefined);
  if (hasLocation) {
    data.location = {
      venue: payload.venue ?? payload.location?.venue ?? existingEvent?.location?.venue ?? "",
      city: payload.city ?? payload.location?.city ?? existingEvent?.location?.city,
      country: payload.country ?? payload.location?.country ?? existingEvent?.location?.country,
      address: payload.address ?? payload.location?.address ?? existingEvent?.location?.address ?? "",
    };
  }

  if (payload.startDate !== undefined) data.startDate = new Date(payload.startDate);
  if (payload.endDate !== undefined) data.endDate = payload.endDate ? new Date(payload.endDate) : undefined;
  if (payload.startTime !== undefined) data.startTime = payload.startTime;
  if (payload.endTime !== undefined) data.endTime = payload.endTime;
  if (payload.price !== undefined) data.price = Number(payload.price);
  if (payload.capacity !== undefined) data.capacity = Number(payload.capacity);
  if (payload.status !== undefined) data.status = payload.status;
  if (payload.isFeatured !== undefined) data.isFeatured = normalizeBoolean(payload.isFeatured);
  if (payload.tags !== undefined) data.tags = normalizeTags(payload.tags);
  if (payload.image !== undefined) data.image = normalizeImagePath(payload.image);

  const startDate = data.startDate ?? existingEvent?.startDate;
  const endDate = data.endDate ?? existingEvent?.endDate;
  if (startDate && endDate && endDate < startDate) {
    throw new ApiError(400, "End date cannot be before start date");
  }

  return data;
};

const buildQueryFilter = async (query, options = {}) => {
  const filter = {};

  if (options.publicOnly) filter.status = "published";
  if (options.organizer) filter.organizer = options.organizer;
  if (query.status && !options.publicOnly) filter.status = query.status;

  if (query.search?.trim()) {
    const searchRegex = new RegExp(query.search.trim(), "i");
    const matchingCategories = await Category.find({
      $or: [{ name: searchRegex }, { slug: searchRegex }],
    }).select("_id");

    filter.$or = [
      { title: searchRegex },
      { description: searchRegex },
      { shortDescription: searchRegex },
      { tags: searchRegex },
      { "location.city": searchRegex },
      { "location.venue": searchRegex },
      ...(matchingCategories.length > 0 ? [{ category: { $in: matchingCategories.map((category) => category._id) } }] : []),
    ];
  }

  if (query.category) {
    if (mongoose.Types.ObjectId.isValid(query.category)) {
      filter.category = query.category;
    } else {
      const category = await Category.findOne({ slug: query.category });
      filter.category = category?._id || new mongoose.Types.ObjectId();
    }
  }

  if (query.city) filter["location.city"] = new RegExp(query.city, "i");
  if (query.country) filter["location.country"] = new RegExp(query.country, "i");

  if (query.minPrice !== undefined || query.maxPrice !== undefined) {
    filter.price = {};
    if (query.minPrice !== undefined) filter.price.$gte = Number(query.minPrice);
    if (query.maxPrice !== undefined) filter.price.$lte = Number(query.maxPrice);
  }

  if (query.startDate !== undefined || query.endDate !== undefined) {
    filter.startDate = {};
    if (query.startDate !== undefined) filter.startDate.$gte = new Date(query.startDate);
    if (query.endDate !== undefined) filter.startDate.$lte = new Date(query.endDate);
  }

  const isFeatured = normalizeBoolean(query.isFeatured);
  if (isFeatured !== undefined) filter.isFeatured = isFeatured;

  return filter;
};

const getSortOption = (sort = "date_asc") => {
  const sortOptions = {
    newest: { createdAt: -1 },
    oldest: { createdAt: 1 },
    price_asc: { price: 1 },
    price_desc: { price: -1 },
    date_asc: { startDate: 1 },
    date_desc: { startDate: -1 },
    popular: { views: -1 },
  };

  return sortOptions[sort] || sortOptions.date_asc;
};

const paginateEvents = async (filter, query) => {
  const page = Math.max(Number(query.page) || 1, 1);
  const limit = Math.min(Math.max(Number(query.limit) || 10, 1), 100);
  const skip = (page - 1) * limit;
  const sort = getSortOption(query.sort);

  const [events, total] = await Promise.all([
    populateEvent(Event.find(filter).sort(sort).skip(skip).limit(limit)),
    Event.countDocuments(filter),
  ]);

  const totalPages = Math.ceil(total / limit) || 1;

  return {
    events,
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

const assertOrganizerAccess = (event, user) => {
  if (user.role === "admin") return;

  if (event.organizer.toString() !== user._id.toString()) {
    throw new ApiError(403, "You do not have permission to manage this event");
  }
};

export const createEvent = async (payload, user) => {
  if (!["organizer", "admin"].includes(user.role)) {
    throw new ApiError(403, "You do not have permission to create events");
  }

  const data = await buildEventPayload(payload);
  const slug = await generateUniqueSlug(Event, payload.slug || payload.title);

  const event = await Event.create({
    ...data,
    slug,
    organizer: user._id,
  });

  return populateEvent(Event.findById(event._id));
};

export const getPublicEvents = async (query) => {
  const filter = await buildQueryFilter(query, { publicOnly: true });
  return paginateEvents(filter, query);
};

export const getEventByIdOrSlug = async (idOrSlug) => {
  const filter = mongoose.Types.ObjectId.isValid(idOrSlug) ? { _id: idOrSlug } : { slug: idOrSlug };
  const event = await populateEvent(Event.findOne(filter));

  if (!event) {
    throw new ApiError(404, "Event not found");
  }

  return event;
};

export const updateEvent = async (id, payload, user) => {
  const event = await Event.findById(id);

  if (!event) {
    throw new ApiError(404, "Event not found");
  }

  assertOrganizerAccess(event, user);

  const titleChanged = payload.title && payload.title.trim() !== event.title;
  const data = await buildEventPayload(payload, { existingEvent: event });
  Object.assign(event, data);

  if (titleChanged) {
    event.slug = await generateUniqueSlug(Event, payload.slug || payload.title, { excludeId: event._id });
  } else if (payload.slug) {
    event.slug = await generateUniqueSlug(Event, payload.slug, { excludeId: event._id });
  }

  await event.save();
  return populateEvent(Event.findById(event._id));
};

export const deleteEvent = async (id, user) => {
  const event = await Event.findById(id);

  if (!event) {
    throw new ApiError(404, "Event not found");
  }

  assertOrganizerAccess(event, user);

  if (event.bookedTickets > 0) {
    throw new ApiError(400, "Cannot delete event with existing bookings");
  }

  await event.deleteOne();
  return event;
};

export const getOrganizerEvents = async (user, query) => {
  const filter = await buildQueryFilter(query, { organizer: user.role === "admin" ? query.organizer : user._id });
  return paginateEvents(filter, query);
};

export const getAdminEvents = async (query) => {
  const filter = await buildQueryFilter(query);
  return paginateEvents(filter, query);
};

export const updateEventStatus = async (id, status) => {
  if (!validStatuses.includes(status)) {
    throw new ApiError(400, "Invalid event status");
  }

  const event = await Event.findByIdAndUpdate(id, { status }, { returnDocument: "after", runValidators: true });

  if (!event) {
    throw new ApiError(404, "Event not found");
  }

  const populated = await populateEvent(Event.findById(event._id));
  await createNotification({
    user: populated.organizer?._id || populated.organizer,
    title: "Event status updated",
    message: `${populated.title} is now ${status.replace(/_/g, " ")}.`,
    type: "event",
    link: `/organizer/events/${populated._id}/edit`,
  });
  return populated;
};

export const toggleFeatured = async (id) => {
  const event = await Event.findById(id);

  if (!event) {
    throw new ApiError(404, "Event not found");
  }

  event.isFeatured = !event.isFeatured;
  await event.save();

  return populateEvent(Event.findById(event._id));
};

export const incrementEventViews = async (id) => {
  return Event.findByIdAndUpdate(id, { $inc: { views: 1 } }, { returnDocument: "after" });
};

export { validStatuses };
