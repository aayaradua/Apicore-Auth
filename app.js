import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import cookieParser from "cookie-parser";
import logger from "./utilis/logger.js";
import authRoute from "./routes/authRoute.js";
import userRoute from "./routes/userRoute.js";
import refreshRoute from "./routes/refreshRoute.js"
import adminRoute from "./routes/adminRoute.js"
import { globalApiLimiter } from "./middlewares/rateLimit.js";
import connectDB from "./config/db.js"
import xss from "xss-clean";
import helmet from "helmet";
import ExpressMongoSanitize from "express-mongo-sanitize";

dotenv.config();

connectDB();

const app = express();
const PORT = process.env.PORT;

app.use(helmet());
app.use(cors({
    origin: process.env.CORS_ORIGIN,
    credentials: true,
}));
app.use(ExpressMongoSanitize({
  replaceWith: '_', 
}));
  
app.use(xss());

app.use(express.json());
app.use(cookieParser());

app.use(globalApiLimiter);

app.use("/api/auth", authRoute);
app.use("/api/user", userRoute);
app.use("/refresh-token", refreshRoute);
app.use("/api/admin", adminRoute);

app.listen(PORT, () => {
    logger.info(`Server is running on https://localhost ${PORT}`);
});