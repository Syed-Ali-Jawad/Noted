import type { Request, Response } from "express";
import {
  deleteUserById,
  getUserById,
  updateUserPassword,
  updateUserProfile,
} from "../services/user.service.js";

const getUserByIdController = async (req: Request, res: Response) => {
  const userId = req.userId!;

  const userProfile = await getUserById(userId);

  return res.status(200).json({ success: true, userProfile });
};

const deleteUserByIdController = async (req: Request, res: Response) => {
  const userId = req.userId!;

  await deleteUserById(userId);

  return res.status(200).json({ success: true, message: "User deleted" });
};

const updateUserPasswordController = async (req: Request, res: Response) => {
  const userId = req.userId!;
  const { oldPassword, newPassword } = req.body;

  await updateUserPassword(
    userId,
    oldPassword,
    newPassword,
  );

  return res.status(200).json({ success: true, message: "Password updated" });
};

const updateUserProfileController = async (req: Request, res: Response) => {
  const userId = req.userId!;
  const { name } = req.body;

  const userProfile = await updateUserProfile(userId, name);

  return res.status(200).json({ success: true, userProfile });
};

export {
  getUserByIdController,
  deleteUserByIdController,
  updateUserPasswordController,
  updateUserProfileController,
};
