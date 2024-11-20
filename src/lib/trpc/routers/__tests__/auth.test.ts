import { describe, expect, it, vi } from "vitest";
import { createCaller, createTestContext } from "../../test/helpers";
import type { deleteSessionTokenCookie, invalidateSession } from "@/lib/auth";

vi.mock("@/lib/auth", async () => {
	const actual =
		await vi.importActual<typeof import("@/lib/auth")>("@/lib/auth");
	return {
		...actual,
		invalidateSession: vi
			.fn<typeof invalidateSession>()
			.mockResolvedValue(undefined),
		deleteSessionTokenCookie: vi
			.fn<typeof deleteSessionTokenCookie>()
			.mockResolvedValue(undefined),
	};
});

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
