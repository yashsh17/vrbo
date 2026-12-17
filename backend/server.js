import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import connectDB from "./config/db.js";
import Property from "./models/Property.js";
import User from "./models/User.js";
import Booking from "./models/Booking.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import auth from "./middleware/auth.js";
import admin from "./middleware/admin.js";
import path from "node:path";
import { fileURLToPath } from "node:url";

const backendDir = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(backendDir, ".env") });

const app = express();
app.use(cors());
app.use(express.json());
app.get("/api/health", (_req, res) => res.json({ status: "ok" }));

/* ================= AUTH ================= */

// REGISTER
app.post("/api/auth/register", async (req, res) => {
  try {
    const { name, email, password } = req.body;

    const exists = await User.findOne({ email });
    if (exists) {
      return res.status(400).json({ message: "User already exists" });
    }

    const hashed = await bcrypt.hash(password, 10);

    const user = new User({
      name,
      email,
      password: hashed,
      role: "user",
    });

    await user.save();
    res.json({ message: "Registered successfully" });
  } catch {
    res.status(500).json({ message: "Register failed" });
  }
});

// LOGIN
app.post("/api/auth/login", async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email });
  if (!user) return res.status(400).json({ message: "Invalid credentials" });

  const match = await bcrypt.compare(password, user.password);
  if (!match) return res.status(400).json({ message: "Invalid credentials" });

  const token = jwt.sign(
    { id: user._id, role: user.role },
    "secretkey",
    { expiresIn: "1d" }
  );

  res.json({
    token,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
  });
});

/* ================= PROPERTIES ================= */

// PUBLIC – get all properties
app.get("/api/properties", async (req, res) => {
  const properties = await Property.find();
  res.json(properties);
});

// ADD property (logged-in user)
app.post("/api/properties", auth, async (req, res) => {
  const { title, location, price } = req.body;
  const property = new Property({ title, location, price });
  await property.save();
  res.status(201).json(property);
});

// UPDATE property
app.put("/api/properties/:id", auth, async (req, res) => {
  const updated = await Property.findByIdAndUpdate(
    req.params.id,
    req.body,
    { new: true }
  );
  res.json(updated);
});

// DELETE property
app.delete("/api/properties/:id", auth, async (req, res) => {
  await Property.findByIdAndDelete(req.params.id);
  res.json({ message: "Property deleted" });
});

/* ================= BOOKINGS ================= */

// CREATE booking
app.post("/api/bookings", auth, async (req, res) => {
  const { propertyId, checkIn, checkOut } = req.body;
  const isDateOnly = (value) => {
    if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
      return false;
    }

    const parsed = new Date(`${value}T00:00:00.000Z`);
    return (
      !Number.isNaN(parsed.getTime()) &&
      parsed.toISOString().slice(0, 10) === value
    );
  };

  if (!mongoose.isValidObjectId(propertyId)) {
    return res.status(400).json({ message: "Invalid property." });
  }

  if (!isDateOnly(checkIn) || !isDateOnly(checkOut) || checkOut <= checkIn) {
    return res.status(400).json({
      message: "Choose valid check-in and check-out dates.",
    });
  }

  const property = await Property.findById(propertyId);
  if (!property) {
    return res.status(404).json({ message: "This stay is no longer available." });
  }

  const existingBooking = await Booking.exists({
    propertyId,
    checkIn: { $lt: checkOut },
    checkOut: { $gt: checkIn },
  });

  if (existingBooking) {
    return res.status(409).json({
      message: "This stay is already booked for some of those dates.",
    });
  }

  const nights =
    (Date.parse(`${checkOut}T00:00:00.000Z`) -
      Date.parse(`${checkIn}T00:00:00.000Z`)) /
    86400000;
  const totalPrice = Number(property.price) * nights;

  if (!Number.isFinite(totalPrice) || totalPrice <= 0) {
    return res.status(400).json({ message: "This stay has an invalid price." });
  }

  const booking = new Booking({
    propertyId,
    checkIn,
    checkOut,
    nights,
    totalPrice,
    userId: req.user.id,
  });
  await booking.save();
  res.status(201).json({
    message: "Booking confirmed",
    bookingId: booking._id,
    nights,
    totalPrice,
  });
});

// MY BOOKINGS (USER)
app.get("/api/bookings/my", auth, async (req, res) => {
  const bookings = await Booking.find({ userId: req.user.id })
    .populate("propertyId", "title location price images");
  res.json(bookings);
});

// CANCEL booking (USER)
app.delete("/api/bookings/:id", auth, async (req, res) => {
  const booking = await Booking.findById(req.params.id);
  if (!booking) return res.status(404).json({ message: "Not found" });

  if (booking.userId.toString() !== req.user.id) {
    return res.status(403).json({ message: "Not authorized" });
  }

  await booking.deleteOne();
  res.json({ message: "Booking cancelled" });
});

/* ================= ADMIN ================= */

// ADMIN – all properties
app.get("/api/admin/properties", auth, admin, async (req, res) => {
  const properties = await Property.find();
  res.json(properties);
});

// ADMIN – all bookings
app.get("/api/admin/bookings", auth, admin, async (req, res) => {
  const bookings = await Booking.find()
    .populate("userId", "name email")
    .populate("propertyId", "title location price");

  res.json(bookings);
});

// ADMIN – delete booking
app.delete("/api/admin/bookings/:id", auth, admin, async (req, res) => {
  await Booking.findByIdAndDelete(req.params.id);
  res.json({ message: "Booking deleted" });
});

/* ================= START SERVER ================= */

const startServer = async () => {
  try {
    await connectDB();
    const port = Number(process.env.PORT) || 5000;
    app.listen(port, () => console.log("Server running on port " + port));
  } catch (error) {
    console.error("Backend startup failed:", error.message);
    process.exitCode = 1;
  }
};

startServer();


