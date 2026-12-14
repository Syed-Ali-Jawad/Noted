import cloudinary from "../config/cloudinary.js";
import { AppError } from "../errors/AppError.js";
import type { UploadApiResponse } from "cloudinary";

const validateNoteId = (id: string) => {
  if (!id) throw new AppError(400, "Note id is required");
};

const uploadToCloudinary = (
  buffer: Buffer,
): Promise<UploadApiResponse> => {
  return new Promise<UploadApiResponse>((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder: "noted/notes",
        resource_type: "image",
      },
      (error, result) => {
        if (error) {
          return reject(error);
        }

        if (!result) {
          return reject(new Error("Cloudinary upload returned no result"));
        }

        resolve(result);
      },
    );

    uploadStream.end(buffer);
  });
};

const deleteFromCloudinary = async (publicId: string) => {
  return cloudinary.uploader.destroy(publicId);
};

const bulkDeleteFromCloudinary = async (publicIds: string[]) => {
  if (!publicIds.length) return;

  return cloudinary.api.delete_resources(publicIds, {
    resource_type: "image",
  });
};

export {
  validateNoteId,
  uploadToCloudinary,
  deleteFromCloudinary,
  bulkDeleteFromCloudinary,
};
