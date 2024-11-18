import { defineConfig } from "vitest/config";
import path from "node:path";

export default defineConfig({
	test: {
		setupFiles: ["./src/lib/trpc/test/setup.ts"],
		alias: {
			"@": path.resolve(__dirname, "./src"),
		},
	},
	resolve: {
		alias: {
			"@": path.resolve(__dirname, "./src"),
		},
	},
});
