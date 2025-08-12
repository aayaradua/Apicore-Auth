import rateLimit from "express-rate-limit";

const FIVE_MINUTES = 5 * 60 * 1000;
const ONE_HOUR = 60 * 60 * 1000;
const ONE_MINUTE = 60 * 1000;

const rateLimitHandler = (req, res) => {
  res.status(429).json({
    error: "Too many requests, please try again later."
  });
};

const defaultOptions = {
  standardHeaders: true, 
  legacyHeaders: false,  
  handler: rateLimitHandler
};

export const registerLimiter = rateLimit({
  ...defaultOptions,
  windowMs: FIVE_MINUTES,
  max: 10,
  handler: (req, res) => {
    res.status(429).json({
      error: "Too many registration requests. Please wait 5 minutes."
    });
  }
});

export const LoginLimiter = rateLimit({
  ...defaultOptions,
  windowMs: ONE_HOUR,
  max: 3,
  handler: (req, res) => {
    res.status(429).json({
      error: "Too many login attempts. Please wait 1 hour before retrying."
    });
  }
});

export const globalApiLimiter = rateLimit({
  ...defaultOptions,
  windowMs: ONE_MINUTE,
  max: 100,
  handler: (req, res) => {
    res.status(429).json({
      error: "Too many requests. Please slow down."
    });
  }
});
