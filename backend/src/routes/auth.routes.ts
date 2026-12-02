import { Router } from "express";
import {
  demoLoginController,
  loginController,
  refreshTokenController,
  registerController,
} from "../controllers/auth.controller.js";
import { validate } from "../middlewares/validate.js";
import {
  loginSchema,
  refreshTokenSchema,
  registerSchema,
} from "../validators/auth.validator.js";
import type { ZodSchema } from "zod/v3";

const authRouter = Router();

authRouter.post("/login", validate(loginSchema), loginController);

authRouter.post("/demo-login", demoLoginController);

authRouter.post("/register", validate(registerSchema), registerController);

authRouter.post(
  "/token/refresh",
  validate(refreshTokenSchema),
  refreshTokenController,
);

export default authRouter;
