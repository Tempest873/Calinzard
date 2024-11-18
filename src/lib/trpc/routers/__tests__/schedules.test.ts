import { db } from "@/lib/db";
import { schedules } from "@/lib/db/schema";
import { beforeEach, describe, expect, it } from "vitest";
import {
	cleanupDatabase,
	createCaller,
	createTestContext,
} from "../../test/helpers";

describe("schedules router", () => {
	beforeEach(async () => {
		await cleanupDatabase();
	});

	describe("getSchedules", () => {
		it("should return all schedules for the user", async () => {
			const ctx = await createTestContext();
			const caller = createCaller(ctx);

			// Insert test schedules
			await db.insert(schedules).values([
				{
					id: "schedule-1",
					title: "Work Schedule",
					userId: ctx.user.id,
				},
				{
					id: "schedule-2",
					title: "Personal Schedule",
					userId: ctx.user.id,
				},
			]);

			const result = await caller.schedules.getSchedules();
			expect(result).toHaveLength(2);
			expect(result.map((s) => s.title)).toContain("Work Schedule");
			expect(result.map((s) => s.title)).toContain("Personal Schedule");
		});
	});

	describe("getScheduleById", () => {
		it("should return a specific schedule", async () => {
			const ctx = await createTestContext();
			const caller = createCaller(ctx);

			// Insert test schedule
			await db.insert(schedules).values({
				id: "schedule-1",
				title: "Test Schedule",
				userId: ctx.user.id,
			});

			const result = await caller.schedules.getScheduleById({
				id: "schedule-1",
			});

			expect(result).toBeDefined();
			expect(result?.title).toBe("Test Schedule");
		});

		it("should return null for non-existent schedule", async () => {
			const ctx = await createTestContext();
			const caller = createCaller(ctx);

			const result = await caller.schedules.getScheduleById({
				id: "non-existent",
			});

			expect(result).toBeNull();
		});
	});
});
