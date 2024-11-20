import { describe, expect, it, vi } from "vitest";
import { createCaller, createTestContext } from "../../test/helpers";

describe("auth router", () => {
	describe("signOut", () => {
		it("should successfully sign out", async () => {
			const ctx = await createTestContext();
			const caller = createCaller(ctx);

			const result = await caller.auth.signOut();
			expect(result).toBeUndefined();
		});
	});
});
