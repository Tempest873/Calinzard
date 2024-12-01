import { createEnv } from "@t3-oss/env-nextjs";
import { z } from "zod";
import "dotenv/config";

export const env = createEnv({
	server: {
		NODE_ENV: z
			.enum(["development", "test", "production"])
			.default("development"),
		DATABASE_URL: z.string().min(1),
		TEST_DATABASE_URL: z
			.literal("postgres://user:pass@localhost:5432/vitest_db")
			.optional()
			.default("postgres://user:pass@localhost:5432/vitest_db"),
		GOOGLE_CLIENT_ID: z.string().min(1),
		GOOGLE_CLIENT_SECRET: z.string().min(1),
		OPENAI_API_KEY: z.string().min(1),
		// GOOGLE_GENERATIVE_AI_API_KEY: z.string().min(1),
		// GROQ_API_KEY: z.string().min(1),
		BASE_URL: z.string().min(1),
		VERCEL_URL: z.string().optional(),
	},
	experimental__runtimeEnv: {
		// NEXT_PUBLIC_PUBLISHABLE_KEY: process.env.NEXT_PUBLIC_PUBLISHABLE_KEY,
	},
});
