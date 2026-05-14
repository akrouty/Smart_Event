import mongoose from "mongoose";
import connectDB from "../config/db.js";
import Category from "../models/Category.js";
import Event from "../models/Event.js";
import User from "../models/User.js";
import { generateSlug, generateUniqueSlug } from "../utils/generateSlug.js";

const PASSWORD = "123456";
const DEMO_TAG = "demo-seed";

const accounts = [
  {
    name: "Admin SmartEvent",
    email: "admin@smartevent.tn",
    password: PASSWORD,
    role: "admin",
  },
  {
    name: "Tunisia Events Organizer",
    email: "organizer@smartevent.tn",
    password: PASSWORD,
    role: "organizer",
  },
  {
    name: "Demo User",
    email: "user@smartevent.tn",
    password: PASSWORD,
    role: "user",
  },
];

const categories = [
  { name: "Music", description: "Concerts, live shows, and music nights.", icon: "music" },
  { name: "Tech", description: "Technology conferences, meetups, and workshops.", icon: "cpu" },
  { name: "Business", description: "Forums, networking, and business events.", icon: "briefcase" },
  { name: "Art", description: "Exhibitions, culture walks, and creative markets.", icon: "palette" },
  { name: "Sports", description: "Sporting activities and wellness events.", icon: "trophy" },
  { name: "Food", description: "Food festivals, tastings, and culinary events.", icon: "utensils" },
  { name: "Education", description: "Career fairs, learning events, and expos.", icon: "graduation-cap" },
  { name: "Travel", description: "Local discovery, tourism, and travel experiences.", icon: "map" },
];

const eventTemplates = [
  {
    title: "Carthage Summer Music Night",
    category: "Music",
    city: "Tunis",
    venue: "Amphitheatre of Carthage",
    price: 45,
    capacity: 500,
    bookedTickets: 34,
    image: "/uploads/events/carthage-music.jpg",
    tags: ["music", "carthage", "summer"],
  },
  {
    title: "Tunis Tech Innovation Summit",
    category: "Tech",
    city: "Tunis",
    venue: "The Dot Tunis",
    price: 80,
    capacity: 300,
    bookedTickets: 46,
    image: "/uploads/events/tunis-tech.jpg",
    tags: ["tech", "innovation", "startup"],
  },
  {
    title: "Sousse Startup Business Forum",
    category: "Business",
    city: "Sousse",
    venue: "Sousse Convention Center",
    price: 60,
    capacity: 250,
    bookedTickets: 22,
    image: "/uploads/events/sousse-business.jpg",
    tags: ["business", "startup", "networking"],
  },
  {
    title: "Medina Art & Culture Walk",
    category: "Art",
    city: "Tunis",
    venue: "Medina of Tunis",
    price: 25,
    capacity: 120,
    bookedTickets: 18,
    image: "/uploads/events/medina-art.jpg",
    tags: ["art", "culture", "medina"],
  },
  {
    title: "Djerba Food Festival",
    category: "Food",
    city: "Djerba",
    venue: "Houmt Souk",
    price: 35,
    capacity: 200,
    bookedTickets: 27,
    image: "/uploads/events/djerba-food.jpg",
    tags: ["food", "festival", "djerba"],
  },
  {
    title: "Hammamet Beach Sports Day",
    category: "Sports",
    city: "Hammamet",
    venue: "Hammamet Beach",
    price: 20,
    capacity: 350,
    bookedTickets: 41,
    image: "/uploads/events/hammamet-sports.jpg",
    tags: ["sports", "beach", "wellness"],
  },
  {
    title: "Sfax Education & Career Expo",
    category: "Education",
    city: "Sfax",
    venue: "Sfax Expo Center",
    price: 15,
    capacity: 400,
    bookedTickets: 55,
    image: "/uploads/events/sfax-education.jpg",
    tags: ["education", "career", "expo"],
  },
  {
    title: "Tozeur Sahara Travel Experience",
    category: "Travel",
    city: "Tozeur",
    venue: "Oasis Cultural Center",
    price: 90,
    capacity: 150,
    bookedTickets: 16,
    image: "/uploads/events/tozeur-travel.jpg",
    tags: ["travel", "sahara", "oasis"],
  },
  {
    title: "Monastir Digital Creators Meetup",
    category: "Tech",
    city: "Monastir",
    venue: "Monastir Marina",
    price: 40,
    capacity: 180,
    bookedTickets: 19,
    image: "/uploads/events/monastir-digital.jpg",
    tags: ["tech", "creators", "digital"],
  },
  {
    title: "Nabeul Handmade Art Market",
    category: "Art",
    city: "Nabeul",
    venue: "Nabeul City Center",
    price: 10,
    capacity: 220,
    bookedTickets: 12,
    image: "/uploads/events/nabeul-market.jpg",
    tags: ["art", "handmade", "market"],
  },
];

const futureDate = (daysFromNow) => {
  const date = new Date();
  date.setDate(date.getDate() + daysFromNow);
  date.setHours(18, 0, 0, 0);
  return date;
};

const upsertAccount = async (account) => {
  let user = await User.findOne({ email: account.email }).select("+password");

  if (!user) {
    user = await User.create(account);
    return user;
  }

  user.name = account.name;
  user.role = account.role;
  user.status = "active";
  user.isEmailVerified = true;
  user.provider = "local";
  user.password = account.password;
  await user.save();
  return user;
};

const seed = async () => {
  await connectDB();

  const seededUsers = {};
  for (const account of accounts) {
    const user = await upsertAccount(account);
    user.isEmailVerified = true;
    await user.save();
    seededUsers[account.role] = user;
    console.log(`Seeded user: ${account.email}`);
  }

  const categoryMap = new Map();
  for (const category of categories) {
    const slug = generateSlug(category.name);
    const doc = await Category.findOneAndUpdate(
      { slug },
      { ...category, slug, isActive: true },
      { new: true, upsert: true, runValidators: true },
    );
    categoryMap.set(category.name, doc);
    console.log(`Seeded category: ${category.name}`);
  }

  const deleteResult = await Event.deleteMany({ tags: DEMO_TAG });
  console.log(`Removed ${deleteResult.deletedCount} previous demo events`);

  const dateOffsets = [20, 28, 35, 42, 50, 58, 65, 72, 80, 88];
  const events = [];

  for (const [index, template] of eventTemplates.entries()) {
    const category = categoryMap.get(template.category);
    const startDate = futureDate(dateOffsets[index]);
    const endDate = new Date(startDate);
    endDate.setHours(21, 30, 0, 0);

    events.push({
      title: template.title,
      slug: await generateUniqueSlug(Event, template.title),
      shortDescription: `${template.title} is a polished demo event in ${template.city}, Tunisia for SmartEvent testing and presentation.`,
      description: `${template.title} is a Tunisia-based demo event created for SmartEvent. It helps showcase event discovery, booking, QR ticketing, favorites, and role-based dashboards with realistic local venues and pricing.`,
      category: category._id,
      organizer: seededUsers.organizer._id,
      image: template.image || "",
      location: {
        venue: template.venue,
        city: template.city,
        country: "Tunisia",
        address: template.venue,
      },
      startDate,
      endDate,
      startTime: "18:00",
      endTime: "21:30",
      price: template.price,
      capacity: template.capacity,
      bookedTickets: template.bookedTickets,
      status: "published",
      isFeatured: index < 3,
      tags: [...template.tags, DEMO_TAG, "tunisia"],
      views: 0,
    });
  }

  await Event.insertMany(events);
  console.log(`Seeded ${events.length} Tunisia demo events`);
  console.log("Demo accounts password: 123456");
};

seed()
  .then(async () => {
    await mongoose.connection.close();
    console.log("Seed completed successfully");
    process.exit(0);
  })
  .catch(async (error) => {
    console.error("Seed failed:");
    console.error(error);
    await mongoose.connection.close();
    process.exit(1);
  });
