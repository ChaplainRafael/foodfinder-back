const { z } = require("zod");


const usernameSchema = z
  .string()
  .trim()
  .min(3, "Username must be at least 3 Character.")
  .max(30, "Username cannot exceed 30 Characters.")
  .regex(
    /^[a-zA-Z0-9_-]+$/,
    "Username can only contain letters, numbers, underscores, and hyphens.",
  )
  .transform((username:string) => username.toLowerCase());

const passwordSchema = z
  .string()
  .min(1, "Password is required!")
  .refine(
    (password:string) => Buffer.byteLength(password, "utf8") <= 72,
    "Password cannot exceed 72 bytes.",
  );
const registerSchema = z
  .object({
    username: usernameSchema,
    password: passwordSchema.min(8, "Password must be at least 8 characters."),
  })
  .strict();
const loginSchema = z
  .object({
    username: usernameSchema,
    password: passwordSchema,
  })
  .strict();


export {
  registerSchema,
  loginSchema,
};
