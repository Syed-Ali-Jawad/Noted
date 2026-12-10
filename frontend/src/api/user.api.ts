import api from "./client";

export type UserProfile = {
  id: string;
  name: string;
  email: string;
  isDemoAccount?: boolean;
};

type UpdateUserProfileArgs = {
  name: string;
};

type UpdatePasswordArgs = {
  oldPassword: string;
  newPassword: string;
};

export const getUserProfile = async () => {
  const { data } = await api.get<{ userProfile: UserProfile }>("/user");
  return data.userProfile;
};

export const updateUserProfile = async (
  _key: string,
  { arg }: { arg: UpdateUserProfileArgs },
) => {
  const { data } = await api.patch<{ userProfile: UserProfile }>(
    "/user/profile",
    arg,
  );
  return data.userProfile;
};

export const updateUserPassword = async (
  _key: string,
  { arg }: { arg: UpdatePasswordArgs },
) => {
  const { data } = await api.patch("/user/security/password", arg);
  return data;
};

export const deleteUserAccount = async (_key: string) => {
  await api.delete("/user");
};
