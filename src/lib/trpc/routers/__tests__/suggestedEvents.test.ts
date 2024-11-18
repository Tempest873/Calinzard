import { db } from "@/lib/db";
import { savedEvents, suggestedEvents } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { beforeEach, describe, expect, it } from "vitest";
import {
	cleanupDatabase,
	createCaller,
	createTestContext,
} from "../../test/helpers";

describe("suggestedEvents router", () => {
	beforeEach(async () => {
		await cleanupDatabase();
	});

	describe("getSuggestedEvents", () => {
		it("should return suggested events with specified statuses", async () => {
			const ctx = await createTestContext();
			const caller = createCaller(ctx);

			// Insert test suggested events
			await db.insert(suggestedEvents).values([
				{
					id: "event-1",
					title: "Unprocessed Event",
					status: "unprocessed",
					description: "Unprocessed Event Description",
				},
				{
					id: "event-2",
					title: "Approved Event",
					status: "approved",
					description: "Approved Event Description",
				},
			]);

			const result = await caller.suggestedEvents.getSuggestedEvents({
				withStatuses: ["unprocessed"],
			});

			expect(result).toHaveLength(1);
			expect(result[0].status).toBe("unprocessed");
		});
	});

	describe("acceptSuggestedEvent", () => {
		it("should accept event and create saved event", async () => {
			const ctx = await createTestContext();
			const caller = createCaller(ctx);

			// Insert test suggested event
			await db.insert(suggestedEvents).values({
				id: "event-1",
				title: "Test Event",
				status: "unprocessed",
				description: "Test Event Description",
			});

			const result = await caller.suggestedEvents.acceptSuggestedEvent({
				id: "event-1",
			});

			expect(result.suggestedEvent.status).toBe("approved");
			expect(result.savedEvent).toBeDefined();
			expect(result.savedEvent.suggestedEventId).toBe("event-1");

			// Verify database state
			const savedEvent = await db.query.savedEvents.findFirst({
				where: eq(savedEvents.suggestedEventId, "event-1"),
			});
			expect(savedEvent).toBeDefined();
		});
	});

	describe("rejectSuggestedEvent", () => {
		it("should reject suggested event", async () => {
			const ctx = await createTestContext();
			const caller = createCaller(ctx);

			// Insert test suggested event
			await db.insert(suggestedEvents).values({
				id: "event-1",
				title: "Test Event",
				status: "unprocessed",
				description: "Test Event Description",
			});

			const result = await caller.suggestedEvents.rejectSuggestedEvent({
				id: "event-1",
			});

			expect(result.suggestedEvent.status).toBe("rejected");
		});
	});
});
