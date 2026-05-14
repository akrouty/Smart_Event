import mongoose from "mongoose";
import connectDB from "../config/db.js";
import Category from "../models/Category.js";
import Event from "../models/Event.js";
import User from "../models/User.js";
import { generateSlug } from "../utils/generateSlug.js";

const PASSWORD = "123456";
const DEMO_TAG = "demo-seed";
const resetDemo = process.argv.includes("--reset-demo");

const organizers = [
  { name: "Carthage Events Group", email: "carthage.organizer@smartevent.tn" },
  { name: "Tunis Tech Community", email: "tech.organizer@smartevent.tn" },
  { name: "Sahel Sports Club", email: "sports.organizer@smartevent.tn" },
  { name: "Djerba Culture House", email: "djerba.organizer@smartevent.tn" },
  { name: "Sfax Business Hub", email: "sfax.organizer@smartevent.tn" },
];

const users = [
  { name: "Demo Attendee One", email: "attendee.one@smartevent.tn" },
  { name: "Demo Attendee Two", email: "attendee.two@smartevent.tn" },
];

const categories = [
  "Music",
  "Tech",
  "Business",
  "Art",
  "Sports",
  "Food",
  "Education",
  "Travel",
  "Culture",
  "Family",
];

const events = [
  ["Carthage Summer Music Night", "Music", "Carthage Events Group", "Tunis", "Amphitheatre of Carthage", 45, 500, true, "/uploads/events/carthage-music.jpg"],
  ["Medina Cultural Evening", "Culture", "Carthage Events Group", "Tunis", "Medina of Tunis", 25, 150, false, "/uploads/events/medina-art.jpg"],
  ["Tunis Tech Innovation Summit", "Tech", "Tunis Tech Community", "Tunis", "The Dot Tunis", 80, 300, true, "/uploads/events/tunis-tech.jpg"],
  ["React Tunisia Meetup", "Tech", "Tunis Tech Community", "Tunis", "Startup Haus Tunis", 35, 180, false, ""],
  ["Sousse Beach Sports Challenge", "Sports", "Sahel Sports Club", "Sousse", "Boujaafar Beach", 20, 250, false, "/uploads/events/sousse-beach.jpg"],
  ["Hammamet Fitness Day", "Sports", "Sahel Sports Club", "Hammamet", "Hammamet Beach", 30, 220, false, "/uploads/events/hammamet-sports.jpg"],
  ["Djerba Food & Culture Festival", "Food", "Djerba Culture House", "Djerba", "Houmt Souk", 40, 300, true, "/uploads/events/djerba-food.jpg"],
  ["Djerba Traditional Art Market", "Art", "Djerba Culture House", "Djerba", "Midoun Cultural Center", 15, 160, false, "/uploads/events/djerba-culture.jpg"],
  ["Sfax Business Forum", "Business", "Sfax Business Hub", "Sfax", "Sfax Expo Center", 65, 280, true, "/uploads/events/sfax-forum.jpg"],
  ["Entrepreneurship Day Sfax", "Business", "Sfax Business Hub", "Sfax", "Business Center Sfax", 50, 180, false, ""],
  ["Nabeul Handmade Market", "Art", "Djerba Culture House", "Nabeul", "Nabeul City Center", 10, 220, false, "/uploads/events/nabeul-market.jpg"],
  ["Monastir Digital Creators Meetup", "Tech", "Tunis Tech Community", "Monastir", "Monastir Marina", 40, 180, false, "/uploads/events/monastir-digital.jpg"],
  ["Tozeur Sahara Travel Experience", "Travel", "Carthage Events Group", "Tozeur", "Oasis Cultural Center", 90, 150, true, "/uploads/events/tozeur-travel.jpg"],
  ["Kairouan Heritage Tour", "Culture", "Carthage Events Group", "Kairouan", "Kairouan Medina", 35, 120, false, "/uploads/events/kairouan-heritage.jpg"],
  ["Bizerte Family Weekend", "Family", "Sahel Sports Club", "Bizerte", "Bizerte Corniche", 18, 200, false, "/uploads/events/bizerte-family.jpg"],
  ["Gabes Oasis Discovery", "Travel", "Djerba Culture House", "Gabes", "Gabes Oasis", 55, 140, false, "/uploads/events/gabes-oasis.jpg"],
  ["Ariana Education Expo", "Education", "Tunis Tech Community", "Ariana", "El Ghazala Technopark", 20, 350, false, "/uploads/events/ariana-education.jpg"],
  ["Mahdia Sea Food Night", "Food", "Djerba Culture House", "Mahdia", "Mahdia Old Port", 45, 190, false, "/uploads/events/mahdia-food.jpg"],
  ["La Marsa Jazz Session", "Music", "Carthage Events Group", "La Marsa", "La Marsa Cultural Space", 55, 180, false, "/uploads/events/la-marsa-jazz.jpg"],
  ["Tunis Women in Business Meetup", "Business", "Sfax Business Hub", "Tunis", "Lake 1 Business Center", 30, 160, false, "/uploads/events/tunis-business.jpg"],
];

const imageOverrides = {
  "Sousse Startup Business Forum": "/uploads/events/sousse-business.jpg",
  "Medina Art & Culture Walk": "/uploads/events/medina-art.jpg",
  "Djerba Food Festival": "/uploads/events/djerba-food.jpg",
  "Hammamet Beach Sports Day": "/uploads/events/hammamet-sports.jpg",
  "Sfax Education & Career Expo": "/uploads/events/sfax-education.jpg",
};

const categoryMeta = {
  Music: ["Concerts, live sessions, and music experiences.", "music"],
  Tech: ["Technology conferences, meetups, and creator events.", "cpu"],
  Business: ["Networking, entrepreneurship, and professional forums.", "briefcase"],
  Art: ["Markets, exhibitions, and creative gatherings.", "palette"],
  Sports: ["Fitness days, outdoor challenges, and community sport.", "trophy"],
  Food: ["Food festivals, tastings, and culinary nights.", "utensils"],
  Education: ["Learning, career, and student-focused events.", "graduation-cap"],
  Travel: ["Local discovery and tourism experiences.", "map"],
  Culture: ["Heritage, local traditions, and cultural evenings.", "landmark"],
  Family: ["Friendly events for families and all ages.", "users"],
};

const futureDate = (daysFromNow, hour = 18) => {
  const date = new Date();
  date.setDate(date.getDate() + daysFromNow);
  date.setHours(hour, 0, 0, 0);
  return date;
};

const deterministicBookedTickets = (title, capacity) => {
  const seed = [...title].reduce((sum, char) => sum + char.charCodeAt(0), 0);
  return Math.min(seed % 31, capacity - 1);
};

const ensureLocalUser = async ({ name, email, role }) => {
  const normalizedEmail = email.toLowerCase();
  let user = await User.findOne({ email: normalizedEmail }).select("+password");

  if (!user) {
    user = await User.create({
      name,
      email: normalizedEmail,
      password: PASSWORD,
      role,
      status: "active",
      provider: "local",
      isEmailVerified: true,
    });
    return { user, created: true };
  }

  user.name = user.name || name;
  user.role = role;
  user.status = "active";
  user.provider = user.provider || "local";
  user.isEmailVerified = true;
  if (!user.password) user.password = PASSWORD;
  await user.save();
  return { user, created: false };
};

const ensureCategory = async (name) => {
  const slug = generateSlug(name);
  const [description, icon] = categoryMeta[name] || [`${name} events.`, ""];
  const category = await Category.findOneAndUpdate(
    { slug },
    { name, slug, description, icon, isActive: true },
    { new: true, upsert: true, runValidators: true },
  );
  return category;
};

const buildEventDescription = ({ title, city, venue, category }) =>
  `${title} brings the ${category.toLowerCase()} community together in ${city} at ${venue}. Guests can expect a well-organized local experience with clear entry, practical scheduling, and a welcoming atmosphere.`;

const seed = async () => {
  await connectDB();
  console.log("MongoDB connected");

  if (resetDemo) {
    const result = await Event.deleteMany({ tags: DEMO_TAG });
    console.log(`Reset demo events removed: ${result.deletedCount}`);
  }

  const categoryMap = new Map();
  for (const name of categories) {
    const category = await ensureCategory(name);
    categoryMap.set(name, category);
    console.log(`Category created/reused: ${name}`);
  }

  const organizerMap = new Map();
  for (const organizer of organizers) {
    const { user, created } = await ensureLocalUser({ ...organizer, role: "organizer" });
    organizerMap.set(organizer.name, user);
    console.log(`Organizer ${created ? "created" : "reused"}: ${organizer.email}`);
  }

  for (const user of users) {
    const result = await ensureLocalUser({ ...user, role: "user" });
    console.log(`User ${result.created ? "created" : "reused"}: ${user.email}`);
  }

  let createdEvents = 0;
  let reusedEvents = 0;

  for (const [index, [title, categoryName, organizerName, city, venue, price, capacity, isFeatured, image]] of events.entries()) {
    const slug = generateSlug(title);
    const category = categoryMap.get(categoryName);
    const organizer = organizerMap.get(organizerName);
    const startDate = futureDate(14 + index * 5, index % 3 === 0 ? 19 : 18);
    const endDate = new Date(startDate);
    endDate.setHours(startDate.getHours() + 3, 0, 0, 0);
    const bookedTickets = deterministicBookedTickets(title, capacity);

    const eventPayload = {
      title,
      slug,
      shortDescription: `${categoryName} event in ${city} at ${venue}.`,
      description: buildEventDescription({ title, city, venue, category: categoryName }),
      category: category._id,
      organizer: organizer._id,
      image: image || imageOverrides[title] || "",
      location: {
        venue,
        city,
        country: "Tunisia",
        address: venue,
      },
      startDate,
      endDate,
      startTime: startDate.toTimeString().slice(0, 5),
      endTime: endDate.toTimeString().slice(0, 5),
      price,
      capacity,
      bookedTickets,
      status: "published",
      isFeatured,
      tags: [DEMO_TAG, "tunisia", categoryName.toLowerCase(), city.toLowerCase().replace(/\s+/g, "-")],
      views: 0,
    };

    const existing = await Event.findOne({ $or: [{ slug }, { title }] });
    if (existing) {
      Object.assign(existing, eventPayload);
      await existing.save();
      reusedEvents += 1;
      console.log(`Event reused: ${title}`);
    } else {
      await Event.create(eventPayload);
      createdEvents += 1;
      console.log(`Event created: ${title}`);
    }
  }

  console.log(`Events created/reused: ${createdEvents} created, ${reusedEvents} reused`);
  console.log("Demo seed completed");
};

seed()
  .then(async () => {
    await mongoose.connection.close();
    process.exit(0);
  })
  .catch(async (error) => {
    console.error("Demo seed failed:");
    console.error(error);
    await mongoose.connection.close();
    process.exit(1);
  });
