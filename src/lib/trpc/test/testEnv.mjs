import { createEnv } from "@t3-oss/env-nextjs";
import { z } from "zod";
import "dotenv/config";

export const testEnv = createEnv({
	server: {
		TEST_DATABASE_URL: z.string().min(1),
	},
});
