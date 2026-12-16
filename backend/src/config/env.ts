import "dotenv/config";
import { z } from "zod";

const envSchema = z.object({
	NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
	PORT: z.coerce.number().default(3000),
	DATABASE_URL: z.string().startsWith("postgresql://"),
	JWT_SECRET: z.string().min(32),
	FRONTEND_URL: z.url().refine((v) => !v.endsWith("/"), "sem barra no final"),
	CLOUDINARY_NAME: z.string().min(1),
	CLOUDINARY_KEY: z.string().min(1),
	CLOUDINARY_SECRET: z.string().min(1),
	STRIPE_SECRET_KEY: z.string().startsWith("sk_"),
	STRIPE_WEBHOOK_SECRET: z.string().startsWith("whsec_"),
});

export const env = envSchema.parse(process.env);
