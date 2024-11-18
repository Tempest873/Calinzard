import { expect, describe, it, beforeEach, vi } from "vitest";
import {
	createTestContext,
	cleanupDatabase,
	createCaller,
} from "../../test/helpers";
import { appRouter } from "../_app";
import { db } from "@/lib/db";
import { savedEvents, suggestedEvents } from "@/lib/db/schema";

describe("savedEvents router", () => {
	beforeEach(async () => {
		await cleanupDatabase();
		vi.clearAllMocks();
	});

	describe("getSavedEvents", () => {
		it("should return saved events with specified statuses", async () => {
			const ctx = await createTestContext();
			const caller = createCaller(ctx);

			// Insert test saved events
			await db.insert(savedEvents).values([
				{
					id: "saved-1",
					title: "Event 1",
					status: "unprocessed",
					userId: ctx.user.id,
					description: "Unprocessed Event Description",
					suggestedEventId: "suggested-1",
				},
				{
					id: "saved-2",
					title: "Event 2",
					status: "approved",
					userId: ctx.user.id,
					description: "Approved Event Description",
					suggestedEventId: "suggested-2",
				},
			]);

			const result = await caller.savedEvents.getSavedEvents({
				withStatuses: ["unprocessed"],
			});

			expect(result).toHaveLength(1);
			expect(result[0].status).toBe("unprocessed");
		});
	});

	describe("exportSavedEvent", () => {
		it("should export event to Google Calendar", async () => {
			const ctx = await createTestContext();
			const caller = createCaller(ctx);

			// Insert test saved event
			await db.insert(savedEvents).values({
				id: "saved-1",
				title: "Export Test Event",
				startTime: new Date(),
				endTime: new Date(),
				status: "unprocessed",
				userId: ctx.user.id,
				description: "Unprocessed Event Description",
				suggestedEventId: "suggested-1",
			});

			const result = await caller.savedEvents.exportSavedEvent({
				id: "saved-1",
			});

			expect(result.htmlLink).toBeDefined();
			expect(result.savedEvents).toBeDefined();
		});
	});
});
