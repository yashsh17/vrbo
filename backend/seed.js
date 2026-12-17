import mongoose from "mongoose";
import dotenv from "dotenv";
import Property from "./models/Property.js";

dotenv.config();

const runSeed = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Mongo connected for seeding");

    await Property.deleteMany();

    await Property.insertMany([
      {
        title: "Luxury Beach Villa",
        location: "Goa, India",
        price: 8500,
        images: [
          "https://images.unsplash.com/photo-1600585154340-be6161a56a0c",
        ],
      },
      {
        title: "Mountain View Cabin",
        location: "Manali, India",
        price: 5200,
        images: [
          "https://images.unsplash.com/photo-1512917774080-9991f1c4c750",
        ],
      },
      {
        title: "Royal Heritage Haveli",
        location: "Jaipur, India",
        price: 9600,
        images: [
          "https://images.unsplash.com/photo-1600585153490-76fb20a32601",
        ],
      },
      {
        title: "Modern City Apartment",
        location: "Bangalore, India",
        price: 4300,
        images: [
          "https://images.unsplash.com/photo-1554995207-c18c203602cb",
        ],
      },
      {
        title: "Lake Side Cottage",
        location: "Udaipur, India",
        price: 6100,
        images: [
          "https://images.unsplash.com/photo-1505691938895-1758d7feb511",
        ],
      },
      {
        title: "Hilltop Chalet",
        location: "Mussoorie, India",
        price: 7200,
        images: [
          "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267",
        ],
      },
      {
        title: "Luxury Penthouse",
        location: "Mumbai, India",
        price: 12000,
        images: [
          "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688",
        ],
      },
      {
        title: "Forest Retreat",
        location: "Coorg, India",
        price: 6800,
        images: [
          "https://images.unsplash.com/photo-1505691723518-36a5ac3b2c81",
        ],
      },
    ]);

    console.log("✅ 8 properties seeded successfully");
    process.exit();
  } catch (err) {
    console.error("❌ Seed error", err);
    process.exit(1);
  }
};

runSeed();
