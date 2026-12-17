import "dotenv/config";

import mongoose from "mongoose";
import app from "./app";

  const PORT:number = Number(process.env.PORT) || 5000;

  async function startServer():Promise<void> {
    try {
      const mongoUri = process.env.MONGO_URI;
      const jwtSecret = process.env.JWT_SECRET;

      if (!mongoUri) {
        throw new Error("MONGO_URI is not configured");
      }

      if (!jwtSecret) {
        throw new Error("JWT_SECRET is not configured");
      }

      await mongoose.connect(mongoUri);
      console.log("Connected to MongoDB");

      app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
      });
    } catch (error:unknown) {
      const message =
      error instanceof Error ? error.message : "Unknown startup error";
      console.error("Failed to start server:", message);
      process.exit(1);
    }
  }

  startServer();
