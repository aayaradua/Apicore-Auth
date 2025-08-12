import mongoose from "mongoose";
import bcrypt from "bcrypt";
import dotenv from "dotenv";
import userModel from "./models/userModel.js"; 
import { logger } from "./utils/logger.js";

dotenv.config(); 

const MONGO_URI = process.env.MONGO_URI;

const connectDB = async () => {
  try {
    await mongoose.connect(MONGO_URI);
    logger.info("Connected to MongoDB.");
  } catch (err) {
    logger.error("MongoDB connection failed:", err.message);
    process.exit(1);
  }
};

const createAdmin = async () => {
  try {
    const existing = await userModel.findOne({ email: "abubakarahmad4900@gmail.com" });
    if (existing) {
      logger.info("Admin already exists.");
      return;
    }

    const hashedPassword = await bcrypt.hash("@Ululalbab2018", 10);

    const adminUser = new userModel({
      username: "aayaradua",
      email: "abubakarahmad4900@gmail.com",
      password: hashedPassword,
      Role: "admin",
    });

    await adminUser.save();
    logger.info("Admin user created successfully.");
  } catch (err) {
    logger.error("Failed to create admin user:", err.message);
  }
};

const run = async () => {
  await connectDB();
  await createAdmin();
  mongoose.disconnect();
};

run();