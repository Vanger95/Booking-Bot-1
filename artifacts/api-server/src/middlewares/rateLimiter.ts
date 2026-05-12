import rateLimit from "express-rate-limit";

const rateLimitMessage = (msg: string) => ({
  error: "RATE_LIMITED",
  message: msg,
});

export const generalLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 120,
  standardHeaders: true,
  legacyHeaders: false,
  message: rateLimitMessage("Too many requests. Please try again shortly."),
  skip: (req) => req.path === "/healthz",
});

export const publicReadLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 60,
  standardHeaders: true,
  legacyHeaders: false,
  message: rateLimitMessage("Too many requests. Please try again shortly."),
});

export const bookingLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: rateLimitMessage(
    "Too many booking attempts. Please wait a moment and try again.",
  ),
});

export const chatLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: rateLimitMessage(
    "Too many messages. Please wait a moment and try again.",
  ),
});
