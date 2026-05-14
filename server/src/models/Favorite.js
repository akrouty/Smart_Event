import mongoose from "mongoose";

const favoriteSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Favorite user is required"],
    },
    event: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Event",
      required: [true, "Favorite event is required"],
    },
  },
  { timestamps: true },
);

favoriteSchema.index({ user: 1 });
favoriteSchema.index({ event: 1 });
favoriteSchema.index({ user: 1, event: 1 }, { unique: true });

const Favorite = mongoose.models.Favorite || mongoose.model("Favorite", favoriteSchema);

export default Favorite;
