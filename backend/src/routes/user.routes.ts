import { Router } from "express";
import authenticate from "../middlewares/authenticate.middleware.js";
import {
  deleteUserByIdController,
  getUserByIdController,
  updateUserPasswordController,
  updateUserProfileController,
} from "../controllers/user.controller.js";
import {
  updatePasswordSchema,
  updateUserProfileSchema,
} from "../validators/user.validator.js";
import { validate } from "../middlewares/validate.js";

const userRouter = Router();

userRouter.use(authenticate);

userRouter.get("/", getUserByIdController);

userRouter.delete("/", deleteUserByIdController);

userRouter.patch(
  "/profile",
  validate(updateUserProfileSchema),
  updateUserProfileController,
);

userRouter.patch(
  "/security/password",
  validate(updatePasswordSchema),
  updateUserPasswordController,
);

export default userRouter;
