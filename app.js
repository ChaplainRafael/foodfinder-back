const express = require("express");
const cors = require("cors");

const recipeRoutes = require("./routes/recipes");
const authRoutes = require("./routes/auth");
const { apiLimiter } = require("./middlewares/rateLimiters");

const app = express();

app.set("trust proxy", 1);

// Middleware
app.use(cors());
app.use(express.json({ limit: "20kb" }));

// Rate limiting
app.use("/api", apiLimiter);

// Routes
app.use("/api/recipes", recipeRoutes);
app.use("/api/auth", authRoutes);

app.get("/", (req, res) => {
  res.send("API walking");
});

module.exports = app;
