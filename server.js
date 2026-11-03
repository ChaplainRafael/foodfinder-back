const express = require("express");
const dotenv = require("dotenv");
const mongoose = require("mongoose");
const cors = require("cors");
const recipeRoutes = require("./routes/recipes");
const authRoutes = require("./routes/auth");
const { apiLimiter } = require("./middlewares/rateLimiters");
dotenv.config();

const app = express();
app.set("trust proxy", 1);

//MWs
app.use(cors());
app.use(express.json({ limit: "20kb" }));
app.use(express.json());
app.use("/api", apiLimiter);
app.use("/api/recipes", recipeRoutes);
app.use("/api/auth", authRoutes);
//routes
app.get("/", (req, res) => {
  res.send("API walking");
});

const PORT = process.env.PORT || 5000;

//THE MOON HAUNTS YOU just joking its a mongoose with a knife
async function startServer() {
  try {
    if (!process.env.MONGO_URI) {
      throw new Error("MONGO_URI is not configured");
    }
    if (!process.env.JWT_SECRET) {
      throw new Error("JWT_SECRET is not Configured");
    }
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Connected to MongoDB");

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Failed to start server:", error.message);
    process.exit(1);
  }
}

startServer();
