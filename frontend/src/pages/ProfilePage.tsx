import Button from "@/ui/custom-button";
import { Input } from "@/ui/input";
import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import useSWR from "swr";
import useSWRMutation from "swr/mutation";
import { useNavigate } from "react-router-dom";
import { cn } from "@/lib/utils";
import {
  deleteUserAccount,
  getUserProfile,
  updateUserPassword,
  updateUserProfile,
  type UserProfile,
} from "@/api/user.api";
import { Loader2 } from "lucide-react";
import PasswordField from "@/components/form-field/PasswordField";
import DeleteConfirmationDialog from "@/components/DeleteConfirmationDialog";
import { PAGE_ROUTES } from "@/shared/constants/constants";
import EmptyState from "@/components/EmptyState";

type ProfileForm = {
  username: string;
  email: string;
};

const ProfilePage = () => {
  const {
    data: userProfile,
    error: profileError,
    isLoading: isLoadingProfile,
    mutate: mutateProfile,
  } = useSWR("/user", getUserProfile);

  if (isLoadingProfile) {
    return (
      <div className="mt-10 flex justify-center">
        <Loader2 className="size-8 animate-spin text-gray-400" />
      </div>
    );
  }

  if (profileError) {
    return (
      <p className="mt-10 text-sm text-red-600" role="alert">
        Unable to load profile: {profileError.message}
      </p>
    );
  }

  if (!userProfile) {
    return (
      <p className="mt-10 text-sm text-red-600" role="alert">
        Unable to load profile. Please try again.
      </p>
    );
  }

  if (userProfile.isDemoAccount) {
    return (
      <div className="mt-10">
        <EmptyState
          title="Profile unavailable"
          description="Profile settings are unavailable when using the demo account."
          ignoreSearch
        />
      </div>
    );
  }

  const updateCachedProfile = async (profile: UserProfile) => {
    await mutateProfile(profile, false);
  };

  return (
    <div className="flex w-full flex-col gap-y-6 mt-8 sm:mt-10">
      <div>
        <h1 className="text-3xl font-bold sm:text-4xl">Profile</h1>
        <p className="mt-2">Manage your account information and security.</p>
      </div>
      <div className="grid w-full max-w-5xl grid-cols-1 gap-4 sm:gap-6 lg:grid-cols-2">
        <ProfileUpdateCard
          userProfile={userProfile}
          onProfileUpdated={updateCachedProfile}
        />
        <ProfileSecurityCard />

        <DeleteAccountCard />
      </div>
    </div>
  );
};

export default ProfilePage;

const ProfileCard = ({
  title,
  children,
  className,
}: {
  title: string;
  children: React.ReactNode;
  className?: string;
}) => (
  <div
    className={cn("bg-white p-5 rounded-xl min-w-0 flex flex-col", className)}
  >
    <h2 className="text-xl font-bold mb-1">{title}</h2>
    {children}
  </div>
);

const DeleteAccountCard = () => {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const navigate = useNavigate();
  const {
    trigger: deleteAccount,
    isMutating,
    error,
  } = useSWRMutation("/user", deleteUserAccount);

  const confirmDelete = async () => {
    try {
      await deleteAccount();
      localStorage.removeItem("token");
      localStorage.removeItem("refreshToken");
      navigate(PAGE_ROUTES.landing, { replace: true });
    } catch {
      // The mutation error is displayed in the confirmation dialog.
    }
  };

  return (
    <>
      <ProfileCard title="Delete Account">
        <p className="text-gray-600 text-sm">
          Permanently delete your account and all notes. This action cannot be
          undone.
        </p>
        <Button
          type="button"
          onClick={() => setIsDialogOpen(true)}
          className="mt-4 h-10 w-fit self-end rounded-lg px-3 bg-red-600 hover:bg-red-700"
        >
          Delete Account
        </Button>
      </ProfileCard>
      <DeleteConfirmationDialog
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        onConfirm={confirmDelete}
        isDeleting={isMutating}
        itemLabel="account"
        errorMessage={
          error?.response?.data?.message ??
          (error ? "Unable to delete account. Please try again." : undefined)
        }
      />
    </>
  );
};

const ProfileUpdateCard = ({
  userProfile,
  onProfileUpdated,
}: {
  userProfile: UserProfile;
  onProfileUpdated: (profile: UserProfile) => Promise<void>;
}) => {
  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { isSubmitting: isSubmittingProfile, isDirty: isDirtyProfile },
  } = useForm<ProfileForm>({ defaultValues: { username: "", email: "" } });

  const {
    trigger: saveProfile,
    error: updateError,
    isMutating: isUpdatingProfile,
  } = useSWRMutation("/user/profile", updateUserProfile);

  const username = watch("username");
  const email = watch("email");

  useEffect(() => {
    reset({ username: userProfile.name, email: userProfile.email });
  }, [reset, userProfile]);

  const onSubmit = async ({ username }: ProfileForm) => {
    const updatedProfile = await saveProfile({ name: username.trim() });
    reset({
      username: updatedProfile.name,
      email: updatedProfile.email,
    });
    await onProfileUpdated(updatedProfile);
  };

  const isSaving = isSubmittingProfile || isUpdatingProfile;

  return (
    <ProfileCard title="Profile Information">
      <div className="flex flex-col gap-y-2">
        <p className="text-gray-600 text-sm">
          Update your personal details and preferences.
        </p>
        <form onSubmit={handleSubmit(onSubmit)}>
          <label className="block text-sm font-medium text-gray-700">
            Username
          </label>
          <Input
            type="text"
            value={username}
            {...register("username")}
            className="mt-1 block w-full rounded-md border-gray-300 focus:ring-0 focus-visible:ring-0 sm:text-sm"
          />
          <label className="block text-sm font-medium text-gray-700 mt-4">
            Email
          </label>
          <Input
            type="email"
            readOnly
            value={email}
            {...register("email")}
            className="mt-1 block w-full rounded-md text-gray-500 bg-gray-200 border-transparent focus:ring-0 focus-visible:ring-0 cursor-not-allowed sm:text-sm"
          />
          <Button
            type="submit"
            disabled={isSaving || !isDirtyProfile}
            className="mt-4 h-10 rounded-lg w-fit px-3 flex items-center justify-self-end"
          >
            {isSaving && <Loader2 className="animate-spin mr-2" size={18} />} Save Changes
          </Button>
          {updateError && (
            <p className="mt-2 text-sm text-red-600" role="alert">
              {updateError.response?.data?.message ??
                "Unable to update profile. Please try again."}
            </p>
          )}
        </form>
      </div>
    </ProfileCard>
  );
};

type PasswordForm = {
  oldPassword: string;
  newPassword: string;
  confirmPassword: string;
};

const ProfileSecurityCard = () => {
  const [successMessage, setSuccessMessage] = useState("");
  const {
    register,
    handleSubmit,
    reset,
    getValues,
    formState: { errors },
  } = useForm<PasswordForm>();
  const {
    trigger: changePassword,
    error,
    isMutating,
  } = useSWRMutation("/user/security/password", updateUserPassword);

  const onSubmit = async ({ oldPassword, newPassword }: PasswordForm) => {
    setSuccessMessage("");
    try {
      await changePassword({ oldPassword, newPassword });
      reset();
      setSuccessMessage("Password updated successfully.");
    } catch {
      // The mutation error is displayed below.
    }
  };

  return (
    <ProfileCard title="Security" className="h-full lg:row-span-2">
      <div className="flex flex-1 flex-col gap-y-2">
        <p className="text-gray-600 text-sm">
          Change your password to keep your account secure.
        </p>
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="mt-2 flex flex-1 flex-col justify-between gap-y-6"
          noValidate
        >
          <PasswordField
            id="old-password"
            label="Current password"
            autoComplete="current-password"
            error={errors.oldPassword}
            registration={register("oldPassword", {
              required: "Current password is required",
              minLength: {
                value: 8,
                message: "Password must be at least 8 characters long",
              },
            })}
          />
          <PasswordField
            id="new-password"
            label="New password"
            autoComplete="new-password"
            error={errors.newPassword}
            registration={register("newPassword", {
              required: "New password is required",
              minLength: {
                value: 8,
                message: "Password must be at least 8 characters long",
              },
            })}
          />
          <PasswordField
            id="confirm-password"
            label="Confirm new password"
            autoComplete="new-password"
            error={errors.confirmPassword}
            registration={register("confirmPassword", {
              required: "Please confirm your new password",
              validate: (value) =>
                value === getValues("newPassword") || "Passwords do not match",
            })}
          />
          <div className="mt-auto">
            {error && (
              <p className="text-xs text-red-600" role="alert">
                {error.response?.data?.message ??
                  "Unable to update password. Please try again."}
              </p>
            )}
            {successMessage && (
              <p className="text-xs text-green-700" role="status">
                {successMessage}
              </p>
            )}
            <Button
              type="submit"
              disabled={isMutating}
              className="mt-4 h-10 rounded-lg w-fit px-3 flex items-center justify-self-end"
            >
              {isMutating && <Loader2 className="animate-spin mr-2" />}{" "}
              {isMutating ? "Updating..." : "Update Password"}
            </Button>
          </div>
        </form>
      </div>
    </ProfileCard>
  );
};
