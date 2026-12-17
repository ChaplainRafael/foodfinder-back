const { registerSchema, loginSchema } = require("../schemas/authSchema");

describe("Authentication Schema", () => {
  describe("register Schema", () => {
    test("should accept valid registration data", () => {
      const result = registerSchema.safeParse({
        username: "rafael123",
        password: "securePassword123",
      });
      expect(result.success).toBe(true);
      expect(result.data.username).toBe("rafael123");
    });

    test("should reject invalid username length (3< for now)", () => {
      const result = registerSchema.safeParse({
        username: "ra",
        password: "securePassword123",
      });

      expect(result.success).toBe(false);
    });

    test("should reject invalid password length (8< for now)", () => {
      const result = registerSchema.safeParse({
        username: "rafael123",
        password: "short",
      });

      expect(result.success).toBe(false);
    });

    test("should reject unexpected parameters", () => {
      const result = registerSchema.safeParse({
        username: "rafael123",
        password: "securePassword123",
        isAdmin: true,
      });

      expect(result.success).toBe(false);
    });
  });
  describe("login Schema", () => {
    test("should accept valid login", () => {
      const result = loginSchema.safeParse({
        username: "RAFAEL",
        password: "myPassword",
      });

      expect(result.success).toBe(true);
      expect(result.data.username).toBe("rafael");
    });

    test("should reject missing password", () => {
      const result = loginSchema.safeParse({
        username: "rafael",
      });

      expect(result.success).toBe(false);
    });
  });
});
