import mongoose from "mongoose";

const eventSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Event title is required"],
      trim: true,
    },
    slug: {
      type: String,
      required: [true, "Event slug is required"],
      unique: true,
      lowercase: true,
      trim: true,
    },
    description: {
      type: String,
      required: [true, "Event description is required"],
      trim: true,
    },
    shortDescription: {
      type: String,
      default: "",
      trim: true,
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      required: [true, "Event category is required"],
    },
    organizer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Event organizer is required"],
    },
    image: {
      type: String,
      default: "",
      trim: true,
    },
    location: {
      venue: {
        type: String,
        default: "",
        trim: true,
      },
      city: {
        type: String,
        required: [true, "Event city is required"],
        trim: true,
      },
      country: {
        type: String,
        required: [true, "Event country is required"],
        trim: true,
      },
      address: {
        type: String,
        default: "",
        trim: true,
      },
    },
    startDate: {
      type: Date,
      required: [true, "Event start date is required"],
    },
    endDate: {
      type: Date,
    },
    startTime: {
      type: String,
      default: "",
      trim: true,
    },
    endTime: {
      type: String,
      default: "",
      trim: true,
    },
    price: {
      type: Number,
      required: [true, "Event price is required"],
      min: [0, "Price cannot be negative"],
    },
    capacity: {
      type: Number,
      required: [true, "Event capacity is required"],
      min: [1, "Capacity must be at least 1"],
    },
    bookedTickets: {
      type: Number,
      default: 0,
      min: [0, "Booked tickets cannot be negative"],
    },
    status: {
      type: String,
      enum: ["draft", "published", "cancelled", "completed", "pending_approval", "rejected"],
      default: "draft",
    },
    isFeatured: {
      type: Boolean,
      default: false,
    },
    tags: [
      {
        type: String,
        trim: true,
      },
    ],
    views: {
      type: Number,
      default: 0,
      min: [0, "Views cannot be negative"],
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  },
);

eventSchema.virtual("availableTickets").get(function availableTickets() {
  return Math.max(this.capacity - this.bookedTickets, 0);
});

eventSchema.virtual("isSoldOut").get(function isSoldOut() {
  return this.bookedTickets >= this.capacity;
});

eventSchema.index({ title: "text", description: "text" });
eventSchema.index({ category: 1 });
eventSchema.index({ organizer: 1 });
eventSchema.index({ status: 1 });
eventSchema.index({ startDate: 1 });
eventSchema.index({ price: 1 });
eventSchema.index({ "location.city": 1 });
eventSchema.index({ isFeatured: 1 });

const Event = mongoose.models.Event || mongoose.model("Event", eventSchema);

export default Event;
