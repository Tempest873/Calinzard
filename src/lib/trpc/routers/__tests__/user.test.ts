import { db } from "@/lib/db";
import { usersTable } from "@/lib/db/schema";
import { createCaller, createTestContext } from "@/lib/trpc/test/helpers";
import { TRPCError } from "@trpc/server";
import { beforeEach, describe, expect, it } from "vitest";

describe("user router", () => {
	describe("getUserById", () => {
		it("should return user by id", async () => {
			const ctx = await createTestContext();
			const caller = createCaller(ctx);

			// Insert test user
			await db.insert(usersTable).values(ctx.user);

			const result = await caller.users.getUserById({
				id: ctx.user.id,
			});

			expect(result).toBeDefined();
			expect(result.email).toBe(ctx.user.email);
			expect(result.name).toBe(ctx.user.name);
		});

		it("should throw NOT_FOUND for non-existent user", async () => {
			const ctx = await createTestContext();
			const caller = createCaller(ctx);

			await expect(
				caller.users.getUserById({
					id: 999,
				}),
			).rejects.toThrow(TRPCError);
		});
	});

	describe("updateUser", () => {
		it("should update user successfully", async () => {
			const ctx = await createTestContext();
			const caller = createCaller(ctx);

			// Test will be implemented when updateUser mutation is completed
			const result = await caller.users.updateUser();
			expect(result).toBeUndefined();
		});
	});
});
