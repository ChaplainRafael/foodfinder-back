import jwt from "jsonwebtoken";
import { Request,Response,NextFunction } from "express";

const authMiddleware = (req:Request, res:Response, next:NextFunction) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({
      message: "Authentication required",
    });
  }

  const token = authHeader.slice(7);

  if (!token) {
    return res.status(401).json({ message: "No token, authorization denied." });
  }
  try {
    const jwtSecret = process.env.JWT_SECRET;
    if (!jwtSecret) {
      throw new Error("JWT_SECRET is not configured");
    }
    const decoded = jwt.verify(token, jwtSecret);
    if (
      decoded === null ||
      typeof decoded !== "object" ||
      !("userId" in decoded) ||
      typeof decoded.userId !== "string" ||
      !decoded.userId
    ) {
      throw new Error("Invalid token payload");
    }

    const user = {
      userId : decoded.userId
    }
    req.user = user;

    next();
  } catch (error) {
    return res.status(401).json({ message: "Token is not valid." });
  }
};

export  {authMiddleware};
