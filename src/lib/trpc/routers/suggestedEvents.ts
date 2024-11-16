import { db } from "@/lib/db/index";
import { savedEvents } from "@/lib/db/schema";
import { suggestedEvents } from "@/lib/db/schema/suggestedEvents";
import { nanoid } from "@/lib/utils";
import { eq, inArray } from "drizzle-orm";
import { z } from "zod";
import { createTRPCRouter, protectedProcedure } from "../init";
import { TRPCError } from "@trpc/server";

export const suggestedEventsRouter = createTRPCRouter({
	getSuggestedEvents: protectedProcedure
		.input(
			z.object({
				withStatuses: z.array(z.enum(["unprocessed", "approved", "rejected"])),
			}),
		)
		.query(async ({ input: { withStatuses } }) => {
			const filteredSuggestedEvents = await db
				.select()
				.from(suggestedEvents)
				.where(inArray(suggestedEvents.status, withStatuses));
			return filteredSuggestedEvents;
		}),
	acceptSuggestedEvent: protectedProcedure
		.input(z.object({ id: z.string() }))
		.mutation(async ({ input: { id: suggestedEventId }, ctx: { user } }) => {
			try {
				const result = await db.transaction(async (tx) => {
					await tx
						.update(suggestedEvents)
						.set({ status: "approved" })
						.where(eq(suggestedEvents.id, suggestedEventId));

					const updatedSuggestedEvent =
						await tx.query.suggestedEvents.findFirst({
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
						})
						.returning();

					return { suggestedEvent: updatedSuggestedEvent, savedEvent };
				});

				return result;
			} catch (err) {
				throw new TRPCError({
					code: "INTERNAL_SERVER_ERROR",
					message: "Error accepting suggested event",
				});
			}
		}),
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
