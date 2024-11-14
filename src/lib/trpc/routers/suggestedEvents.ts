import { getUserAuth } from "@/lib/auth/utils";
import { db } from "@/lib/db/index";
import { type CompleteSavedEvent, savedEvents } from "@/lib/db/schema";
import {
	type SuggestedEventId,
	suggestedEventIdSchema,
	suggestedEvents,
} from "@/lib/db/schema/suggestedEvents";
import { nanoid } from "@/lib/utils";
import { eq, inArray } from "drizzle-orm";
import { z } from "zod";
import { createTRPCRouter, protectedProcedure } from "../init";

export const suggestedEventsRouter = createTRPCRouter({
	getPendingSuggestedEvents: protectedProcedure.query(async () => {
		const rows = await db
			.select()
			.from(suggestedEvents)
			.where(eq(suggestedEvents.status, "pending"));
		return { pendingSuggestedEvents: rows };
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
				const message = (err as Error).message ?? "Error, please try again";
				console.error(message);
				throw { error: message };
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

const getSuggestedEventByIdWithSavedEvents = async (id: SuggestedEventId) => {
	const { id: suggestedEventId } = suggestedEventIdSchema.parse({ id });
	const rows = await db
		.select({ suggestedEvent: suggestedEvents, savedEvent: savedEvents })
		.from(suggestedEvents)
		.where(eq(suggestedEvents.id, suggestedEventId))
		.leftJoin(
			savedEvents,
			eq(suggestedEvents.id, savedEvents.suggestedEventId),
		);
	if (rows.length === 0) return {};
	const r = rows[0].suggestedEvent;
	const rs = rows
		.filter((r) => r.savedEvent !== null)
		.map((s) => s.savedEvent) as CompleteSavedEvent[];

	return { suggestedEvent: r, savedEvents: rs };
};
