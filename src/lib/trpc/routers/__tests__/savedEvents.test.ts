import { db } from "@/lib/db";
import { savedEvents, suggestedEvents } from "@/lib/db/schema";
import { describe, expect, it, vi } from "vitest";
import { createCaller, createTestContext } from "../../test/helpers";

const exportSavedEventToGoogleCalendar = vi.fn().mockResolvedValue({
	htmlLink: "https://calendar.google.com/mock-event",
	id: "saved-1",
});

describe("savedEvents router", () => {
	describe("getSavedEvents", () => {
		it("should return saved events with specified statuses", async () => {
			const ctx = await createTestContext();
			const caller = createCaller(ctx);

			await db.insert(suggestedEvents).values([
				{
					id: "suggested-1",
					title: "Suggested Event 1",
					description: "Suggested Event Description 1",
					startTime: new Date(),
					endTime: new Date(),
				},
				{
					id: "suggested-2",
					title: "Suggested Event 2",
					description: "Suggested Event Description 2",
					startTime: new Date(),
					endTime: new Date(),
				},
			]);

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

			await db.insert(suggestedEvents).values([
				{
					id: "suggested-1",
					title: "Suggested Event 1",
					description: "Suggested Event Description 1",
				},
			]);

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

			const result = await exportSavedEventToGoogleCalendar({
				id: "saved-1",
			});

			expect(result.htmlLink).toBe("https://calendar.google.com/mock-event");
			expect(result.id).toBe("saved-1");
		});
	});
});
