import mongoose from "mongoose";

const bookingSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    propertyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Property",
      required: true,
    },
    checkIn: String,
    checkOut: String,
    nights: Number,
    totalPrice: Number,
  },
  { timestamps: true }
);

export default mongoose.model("Booking", bookingSchema);
