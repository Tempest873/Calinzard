/**
 * Suggested Events Router
 * Handles operations for event suggestions extracted from emails.
 * Manages the workflow of reviewing and processing suggested calendar events.
 */

import { db } from "@/lib/db/index";
import { savedEvents } from "@/lib/db/schema";
import { suggestedEvents } from "@/lib/db/schema/suggestedEvents";
import { nanoid } from "@/lib/utils";
import { desc, eq, inArray } from "drizzle-orm";
import { z } from "zod";
import { createTRPCRouter, protectedProcedure } from "../init";

/**
 * Suggested Events Router Configuration
 * Provides endpoints for managing suggested events workflow.
 */
export const suggestedEventsRouter = createTRPCRouter({
	/**
	 * Get Suggested Events
	 * Retrieves suggested events filtered by their status.
	 */
	getSuggestedEvents: protectedProcedure
		.input(
			z.object({
				withStatuses: z.array(z.enum(["unprocessed", "approved", "rejected"])),
			}),
		)
		.query(async ({ input: { withStatuses } }) => {
			const filteredSuggestedEvents = await db.query.suggestedEvents.findMany({
				where: inArray(suggestedEvents.status, withStatuses),
				orderBy: desc(suggestedEvents.startTime),
			});
			return filteredSuggestedEvents;
		}),

	/**
	 * Accept Suggested Event
	 * Approves a suggested event and creates a corresponding saved event.
	 */
	acceptSuggestedEvent: protectedProcedure
		.input(z.object({ id: z.string() }))
		.mutation(async ({ input: { id: suggestedEventId }, ctx: { user } }) => {
			const result = await db.transaction(async (tx) => {
				await tx
					.update(suggestedEvents)
					.set({ status: "approved" })
					.where(eq(suggestedEvents.id, suggestedEventId));

				const updatedSuggestedEvent = await tx.query.suggestedEvents.findFirst({
					where: eq(suggestedEvents.id, suggestedEventId),
				});

				if (!updatedSuggestedEvent) {
					throw new Error("Suggested event not found");
				}

				const [savedEvent] = await tx
					.insert(savedEvents)
					.values({
						...updatedSuggestedEvent,
						id: nanoid(),
						userId: user.id,
						suggestedEventId,
						status: "unprocessed",
					})
					.returning();

				return { suggestedEvent: updatedSuggestedEvent, savedEvent };
			});

			return result;
		}),

	/**
	 * Bulk Accept Suggested Events
	 * Approves multiple suggested events and creates corresponding saved events.
	 */
	bulkAcceptSuggestedEvents: protectedProcedure
		.input(z.object({ ids: z.array(z.string()) }))
		.mutation(async ({ input: { ids }, ctx: { user } }) => {
			try {
				const result = await db.transaction(async (tx) => {
					await tx
						.update(suggestedEvents)
						.set({ status: "approved" })
						.where(inArray(suggestedEvents.id, ids));

					const updatedSuggestedEvents = await tx
						.select()
						.from(suggestedEvents)
						.where(inArray(suggestedEvents.id, ids));

					const insertedSavedEvents = await tx.insert(savedEvents).values(
						updatedSuggestedEvents.map((event) => ({
							...event,
							id: nanoid(),
							userId: user.id,
							suggestedEventId: event.id,
						})),
					);

					return {
						suggestedEvents: updatedSuggestedEvents,
						savedEvents: insertedSavedEvents,
					};
				});

				return result;
			} catch (err) {
				const message = (err as Error).message ?? "Error, please try again";
				console.error(message);
				throw { error: message };
			}
		}),

	/**
	 * Reject Suggested Event
	 * Marks a suggested event as rejected.
	 */
	rejectSuggestedEvent: protectedProcedure
		.input(z.object({ id: z.string() }))
		.mutation(async ({ input: { id: suggestedEventId } }) => {
			try {
				const [s] = await db
					.update(suggestedEvents)
					.set({ status: "rejected" })
					.where(eq(suggestedEvents.id, suggestedEventId))
					.returning();
				return { suggestedEvent: s };
			} catch (err) {
				const message = (err as Error).message ?? "Error, please try again";
				console.error(message);
				throw { error: message };
			}
		}),

	/**
	 * Bulk Reject Suggested Events
	 * Marks multiple suggested events as rejected.
	 */
	bulkRejectSuggestedEvents: protectedProcedure
		.input(z.object({ ids: z.array(z.string()) }))
		.mutation(async ({ input: { ids } }) => {
			try {
				await db
					.update(suggestedEvents)
					.set({ status: "rejected" })
					.where(inArray(suggestedEvents.id, ids));
			} catch (err) {
				const message = (err as Error).message ?? "Error, please try again";
				console.error(message);
				throw { error: message };
			}
		}),
});
