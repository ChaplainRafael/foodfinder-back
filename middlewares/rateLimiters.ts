import crypto from "node:crypto";
import { rateLimit, ipKeyGenerator } from "express-rate-limit";
// General protection: all /api requests.
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 300,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many requests. Please try again later.",
  },
});

// Login: limits requests from one IP.
const loginIpLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many login attempts. Please try again later.",
  },
});

// Login: limits failed attempts against one username,
// even when requests come from different IPs.
const loginAccountLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  skipSuccessfulRequests: true,

  keyGenerator: (req) => {
    const username = String(req.body?.username ?? "")
      .trim()
      .toLowerCase();

    // Malformed requests use the IP counter instead.
    if (!username) {
      if (!req.ip) {
      throw new Error("Unable to determine client IP");
      }

      return `ip:${ipKeyGenerator(req.ip)}`;
    }

    const usernameHash = crypto
      .createHash("sha256")
      .update(username)
      .digest("hex");

    return `account:${usernameHash}`;
  },

  message: {
    success: false,
    message: "Too many failed login attempts. Please try again later.",
  },
});

// Registration: limits account creation attempts per IP.
const registerLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 5,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many registration attempts. Please try again later.",
  },
});

// Authenticated recipe operations: limits each user.
const userActionLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 60,
  standardHeaders: "draft-8",
  legacyHeaders: false,

  keyGenerator: (req) => {
  if (!req.user) {
    throw new Error("Authenticated user missing from request");
  }

  return `user:${req.user.userId}`;
},

  message: {
    success: false,
    message: "Too many requests. Please slow down.",
  },
});

// Public Spoonacular endpoints: shared IP-based quota.
const spoonacularLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  limit: 30,
  standardHeaders: "draft-8",
  legacyHeaders: false,

  message: {
    success: false,
    message: "Recipe API limit reached. Please try again later.",
  },
});

export {
  apiLimiter,
  loginIpLimiter,
  loginAccountLimiter,
  registerLimiter,
  userActionLimiter,
  spoonacularLimiter,
};
