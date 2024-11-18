import { expect, describe, it, beforeEach, vi } from "vitest";
import { createCaller, createTestContext } from "../../test/helpers";
import { appRouter } from "../_app";
import { TRPCError } from "@trpc/server";

describe("auth router", () => {
	beforeEach(() => {
		vi.clearAllMocks();
	});

	describe("signOut", () => {
		it("should successfully sign out", async () => {
			const ctx = await createTestContext();
			const caller = createCaller(ctx);

			const result = await caller.auth.signOut();
			expect(result).toBeUndefined();
		});

		it("should throw when session is invalid", async () => {
			const ctx = await createTestContext({ session: null });
			const caller = createCaller(ctx);

			await expect(caller.auth.signOut()).rejects.toThrow(TRPCError);
		});
	});
});
