const User = require("../models/User");
const bcrypt = require("bcrypt");
const request = require("supertest");
const app = require("../app");
const jwt = require("jsonwebtoken");

//SPEAK TO ME MACHINE SPIRIT,,,BY THE WISDOM OF THE OMNISSIAH
describe("Authentication Routes", () => {
  describe("POST /api/auth/register", () => {
    test("should register a user with a hashed PW", async () => {
      const response = await request(app).post("/api/auth/register").send({
        username: "rafael",
        password: "securePassword123",
      });

      expect(response.status).toBe(200);
      expect(response.body.message).toBe("user created");

      const user = await User.findOne({
        username: "rafael",
      }).select("+password");

      expect(user).not.toBeNull();
      expect(user.password).not.toBe("securePassword123");

      const comparePassword = await bcrypt.compare(
        "securePassword123",
        user.password,
      );

      expect(comparePassword).toBe(true);
    });

    test("should reject duplicate user", async () => {
      //mock user info
      const userData = {
        username: "duplicateUser",
        password: "securePassword123",
      };

      await request(app).post("/api/auth/register").send(userData);

      const response = await request(app)
        .post("/api/auth/register")
        .send(userData);

      expect(response.status).toBe(400);
      expect(response.body.message).toBe("Username Taken");
    });

    test("should reject invalid registration data", async () => {
      const response = await request(app).post("/api/auth/register").send({
        username: "abc",
        password: "123",
      });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe("Invalid request data.");
    });

    test("should reject unexpected properties", async () => {
      const response = await request(app).post("/api/auth/register").send({
        username: "testUser",
        password: "securePassword",
        isAdmin: true,
      });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);

      const user = await User.findOne({ username: "testUser" });
      expect(user).toBeNull();
    });
  });

  describe("POST /api/auth/login", () => {
    const createUser = async () => {
      const hashedPassword = await bcrypt.hash("securePassword123", 10);
      await User.create({
        username: "loginUser",
        password: hashedPassword,
      });
    };
    test("should login successfully and return a JWT", async () => {
      await createUser();

      const response = await request(app).post("/api/auth/login").send({
        username: "loginUser",
        password: "securePassword123",
      });

      const decoded = jwt.verify(response.body.token, process.env.JWT_SECRET);

      expect(decoded.userId).toBeDefined();
      expect(response.status).toBe(200);
    });

    test("should reject incorrect password", async () => {
      await createUser();

      const response = await request(app).post("/api/auth/login").send({
        username: "loginUser",
        password: "notSecurePassword123",
      });

      expect(response.status).toBe(401);
      expect(response.body.token).toBeUndefined();
      expect(response.body.error).toBe("Invalid Credentials");
    });

    test("should reject missing username", async () => {
      await createUser();

      const response = await request(app).post("/api/auth/login").send({
        password: "securePassword123",
      });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe("Invalid request data.");
    });

    test("should reject unexpected properties", async () => {
      await createUser();

      const response = await request(app).post("/api/auth/login").send({
        username: "loginUser",
        password: "securePassword123",
        isAdmin: true,
      });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });

    test("should reject nonexistent username", async () => {
      const response = await request(app).post("/api/auth/login").send({
        username: "nonexistentuser",
        password: "securePassword123",
      });

      expect(response.status).toBe(401);
      expect(response.body.error).toBe("Invalid Credentials");
    });
  });
});
