import { env } from "../config/env.js";
import { AppError } from "../errors/AppError.js";
import { prisma } from "../lib/prisma.js";
import bcrypt from "bcryptjs";

const getUserById = async (id: string) => {
  const userProfile = await prisma.user.findUnique({
    where: {
      id,
    },
    select: {
      id: true,
      name: true,
      email: true,
    },
  });

  if (!userProfile) throw new AppError(404, "User not found");

  return {
    ...userProfile,
    ...(userProfile.email === env.demoEmail && { isDemoAccount: true }),
  };
};

const deleteUserById = async (id: string) => {
  const userProfile = await prisma.user.deleteMany({
    where: {
      id,
    },
  });

  if (userProfile.count === 0) throw new AppError(404, "User not found");

  return userProfile;
};

const updateUserPassword = async (
  id: string,
  oldPassword: string,
  newPassword: string,
) => {
  const result = await prisma.user.findUnique({
    where: {
      id,
    },
    select: {
      password: true,
    },
  });

  if (!result) throw new AppError(404, "User not found");

  const isValidPassword = await bcrypt.compare(oldPassword, result.password);

  if (!isValidPassword) throw new AppError(400, "Invalid password");

  const hashedPassword = await bcrypt.hash(newPassword, 10);

  await prisma.user.update({
    where: {
      id,
    },
    data: {
      password: hashedPassword,
    },
  });
};

const updateUserProfile = async (id: string, name: string) => {
  const result = await prisma.user.updateMany({
    where: { id },
    data: { name },
  });

  if (result.count === 0) throw new AppError(404, "User not found");

  return getUserById(id);
};

export { getUserById, deleteUserById, updateUserPassword, updateUserProfile };
