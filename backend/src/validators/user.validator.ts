import { z } from "zod";

const updatePasswordSchema = z.object({
  oldPassword: z
    .string()
    .min(8, { message: "Old password must be at least 8 characters long" }),
  newPassword: z
    .string()
    .min(8, { message: "New password must be at least 8 characters long" }),
});

const updateUserProfileSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, { message: "Username is required" })
    .max(100, { message: "Username must be 100 characters or fewer" }),
});

export { updatePasswordSchema, updateUserProfileSchema };
