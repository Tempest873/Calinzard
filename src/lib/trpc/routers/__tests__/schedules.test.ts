import { db } from "@/lib/db";
import { schedules } from "@/lib/db/schema";
import { describe, expect, it } from "vitest";
import { createCaller, createTestContext } from "../../test/helpers";

describe("schedules router", () => {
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
});
