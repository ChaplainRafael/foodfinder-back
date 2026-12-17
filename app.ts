import express from "express";
import cors from "cors";

import recipeRoutes from "./routes/recipes";
import authRoutes from "./routes/auth";
import { apiLimiter } from "./middlewares/rateLimiters";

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

export default app;
