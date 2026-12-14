import dotenv from "dotenv";
import type { SignOptions } from "jsonwebtoken";

dotenv.config();

type Env = {
  dbUrl: string;
  port: string;
  jwtSecret: string;
  refreshSecret: string;
  jwtExpiresIn: NonNullable<SignOptions["expiresIn"]>;
  jwtRefreshExpiresIn: NonNullable<SignOptions["expiresIn"]>;
  frontendUrl: string;
  demoEmail: string;
  demoPassword: string;
  cloudinaryCloudName: string;
  cloudinaryApiKey: string;
  cloudinaryApiSecret: string;
};

export const env: Env = {
  dbUrl: process.env.DATABASE_URL!,
  port: process.env.PORT || "3000",
  jwtSecret: process.env.JWT_SECRET!,
  refreshSecret: process.env.REFRESH_SECRET!,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN! as NonNullable<
    SignOptions["expiresIn"]
  >,
  jwtRefreshExpiresIn: process.env.REFRESH_EXPIRES_IN! as NonNullable<
    SignOptions["expiresIn"]
  >,
  frontendUrl: process.env.FRONTEND_URL!,
  demoEmail: process.env.DEMO_EMAIL?.toLowerCase().trim()!,
  demoPassword: process.env.DEMO_PASSWORD?.trim()!,
  cloudinaryCloudName: process.env.CLOUDINARY_CLOUD_NAME!,
  cloudinaryApiKey: process.env.CLOUDINARY_API_KEY!,
  cloudinaryApiSecret: process.env.CLOUDINARY_API_SECRET!,
};
