import { defineConfig } from "vitest/config";
import path from "node:path";

export default defineConfig({
	test: {
		coverage: {
			provider: "v8", // or 'istanbul'
			reporter: ["text", "json", "html"],
			include: ["src/**"],
			exclude: ["src/lib/trpc/test/**"],
		},
		setupFiles: ["./src/lib/trpc/test/setup.ts"],
		alias: {
			"@": path.resolve(__dirname, "./src"),
		},
		testTimeout: 10 * 1000,
	},
	resolve: {
		alias: {
			"@": path.resolve(__dirname, "./src"),
		},
	},
});
