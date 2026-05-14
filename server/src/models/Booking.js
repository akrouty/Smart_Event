import mongoose from "mongoose";

const bookingSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Booking user is required"],
    },
    event: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Event",
      required: [true, "Booking event is required"],
    },
    organizer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Booking organizer is required"],
    },
    quantity: {
      type: Number,
      required: [true, "Ticket quantity is required"],
      min: [1, "Quantity must be at least 1"],
    },
    totalPrice: {
      type: Number,
      required: [true, "Total price is required"],
      min: [0, "Total price cannot be negative"],
    },
    ticketCode: {
      type: String,
      required: [true, "Ticket code is required"],
      unique: true,
      trim: true,
    },
    qrCodeData: {
      type: String,
      required: [true, "QR code data is required"],
    },
    status: {
      type: String,
      enum: ["confirmed", "cancelled", "checked_in"],
      default: "confirmed",
    },
    eventSnapshot: {
      title: { type: String, default: "" },
      slug: { type: String, default: "" },
      date: { type: Date },
      startTime: { type: String, default: "" },
      location: {
        venue: { type: String, default: "" },
        city: { type: String, default: "" },
        country: { type: String, default: "" },
        address: { type: String, default: "" },
      },
      priceAtBooking: { type: Number, default: 0 },
      image: { type: String, default: "" },
    },
    attendee: {
      name: { type: String, default: "" },
      email: { type: String, default: "" },
    },
    cancelledAt: { type: Date },
    checkedInAt: { type: Date },
  },
  { timestamps: true },
);

bookingSchema.index({ user: 1 });
bookingSchema.index({ event: 1 });
bookingSchema.index({ organizer: 1 });
bookingSchema.index({ status: 1 });
bookingSchema.index({ createdAt: -1 });

const Booking = mongoose.models.Booking || mongoose.model("Booking", bookingSchema);

export default Booking;
