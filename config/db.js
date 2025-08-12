import mongoose from "mongoose";
import logger from "../utilis/logger.js";

const connectDb = async () => {
    try {
        mongoose.connect(process.env.MONGO_URI);
        logger.info("Mongo DB is connected successfully.");
    } catch (err) {
        logger.error(`Mongo DB connection failed: ${err.message}`);
        process.exit(1);
    }
};
export default connectDb;