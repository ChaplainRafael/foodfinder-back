const express = require("express");
const router = express.Router();
const User = require("../models/User");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const { registerSchema, loginSchema } = require("../schemas/authSchema");
const { validateRequest } = require("../middlewares/validateRequest");
const {
  loginIpLimiter,
  loginAccountLimiter,
  registerLimiter,
} = require("../middlewares/rateLimiters");

const DUMMY_HASH = bcrypt.hashSync("dummy-password-for-timing-only", 10);
//register route
router.post(
  "/register",
  registerLimiter,
  validateRequest(registerSchema),
  async (req, res) => {
    try {
      const { username, password } = req.validatedBody;
      const existingUser = await User.findOne({ username });
      if (existingUser) {
        return res.status(400).json({ message: "Username Taken" });
      }

      const hashedPassword = await bcrypt.hash(password, 10);
      const user = new User({ username, password: hashedPassword });
      await user.save();
      res.json({ message: "user created" });
    } catch (error) {
      console.error(error);
      res.status(400).json({ error: "registration failed" });
    }
  },
);

//login route
router.post(
  "/login",
  loginIpLimiter,
  loginAccountLimiter,
  validateRequest(loginSchema),
  async (req, res) => {
    try {
      const { username, password } = req.validatedBody;
      const user = await User.findOne({ username }).select("+password");

      if (!user) {
        await bcrypt.compare(password, DUMMY_HASH);
        return res.status(401).json({ error: "Invalid Credentials" });
      }
      const isMatch = await bcrypt.compare(password, user.password);

      if (!isMatch)
        return res.status(401).json({ error: "Invalid Credentials" });

      const token = jwt.sign(
        { userId: user._id.toString() },
        process.env.JWT_SECRET,
        {
          expiresIn: "1h",
        },
      );
      res.json({ token });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Login failed" });
    }
  },
);

module.exports = router;
