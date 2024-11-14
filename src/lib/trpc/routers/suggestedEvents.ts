import { getUserAuth } from "@/lib/auth/utils";
import { db } from "@/lib/db/index";
import { type CompleteSavedEvent, savedEvents } from "@/lib/db/schema";
import {
	type NewSuggestedEventParams,
	type SuggestedEventId,
	type UpdateSuggestedEventParams,
	insertSuggestedEventParams,
	insertSuggestedEventSchema,
	suggestedEventIdSchema,
	suggestedEvents,
	updateSuggestedEventParams,
	updateSuggestedEventSchema,
} from "@/lib/db/schema/suggestedEvents";
import { nanoid } from "@/lib/utils";
import { eq, inArray } from "drizzle-orm";
import { z } from "zod";
import { createTRPCRouter, protectedProcedure } from "../init";
import { TRPCError } from "@trpc/server";

export const suggestedEventsRouter = createTRPCRouter({
	getSuggestedEvents: protectedProcedure.query(async () => {
		const rows = await db.select().from(suggestedEvents);
		const s = rows;
		return { suggestedEvents: s };
	}),
	getPendingSuggestedEvents: protectedProcedure.query(async () => {
		const rows = await db
			.select()
			.from(suggestedEvents)
			.where(eq(suggestedEvents.status, "pending"));
		return { pendingSuggestedEvents: rows };
	}),
	getSuggestedEventById: protectedProcedure
		.input(z.object({ id: z.string() }))
		.query(async ({ input: { id: suggestedEventId } }) => {
			const maybeSuggestedEvent = await db.query.suggestedEvents.findFirst({
				where: eq(suggestedEvents.id, suggestedEventId),
			});
			if (!maybeSuggestedEvent)
				throw new TRPCError({
					code: "NOT_FOUND",
					message: `Suggested event with id ${suggestedEventId} not found`,
				});
			const suggestedEvent = maybeSuggestedEvent;
			return suggestedEvent;
		}),
	acceptSuggestedEvent: protectedProcedure
		.input(suggestedEventIdSchema)
		.mutation(async ({ input }) => {
			return acceptSuggestedEvent(input.id);
		}),
	bulkAcceptSuggestedEvents: protectedProcedure
		.input(z.object({ ids: z.array(suggestedEventIdSchema.shape.id) }))
		.mutation(async ({ input: { ids } }) => {
			return bulkAcceptSuggestedEvents(ids);
		}),
	rejectSuggestedEvent: protectedProcedure
		.input(suggestedEventIdSchema)
		.mutation(async ({ input }) => {
			return rejectSuggestedEvent(input.id);
		}),
	bulkRejectSuggestedEvents: protectedProcedure
		.input(z.object({ ids: z.array(suggestedEventIdSchema.shape.id) }))
		.mutation(async ({ input: { ids } }) => {
			return bulkRejectSuggestedEvents(ids);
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

const acceptSuggestedEvent = async (id: SuggestedEventId) => {
	const { session } = await getUserAuth();
	const { id: suggestedEventId } = suggestedEventIdSchema.parse({ id });
	try {
		const result = await db.transaction(async (tx) => {
			await tx
				.update(suggestedEvents)
				.set({ status: "approved" })
				.where(eq(suggestedEvents.id, suggestedEventId));

			const [updatedSuggestedEvent] = await tx
				.select()
				.from(suggestedEvents)
				.where(eq(suggestedEvents.id, suggestedEventId));

			if (!updatedSuggestedEvent) {
				throw new Error("Suggested event not found");
			}

			const [savedEvent] = await tx
				.insert(savedEvents)
				.values({
					...updatedSuggestedEvent,
					id: nanoid(),
					userId: session?.user.id!,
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
};

const bulkAcceptSuggestedEvents = async (ids: SuggestedEventId[]) => {
	const { session } = await getUserAuth();
	const parsedIds = z.array(suggestedEventIdSchema.shape.id).parse(ids);
	try {
		const result = await db.transaction(async (tx) => {
			await tx
				.update(suggestedEvents)
				.set({ status: "approved" })
				.where(inArray(suggestedEvents.id, parsedIds));

			const updatedSuggestedEvents = await tx
				.select()
				.from(suggestedEvents)
				.where(inArray(suggestedEvents.id, parsedIds));

			const insertedSavedEvents = await tx.insert(savedEvents).values(
				updatedSuggestedEvents.map((event) => ({
					...event,
					id: nanoid(),
					userId: session?.user.id!,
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
};

const rejectSuggestedEvent = async (id: SuggestedEventId) => {
	const { id: suggestedEventId } = suggestedEventIdSchema.parse({ id });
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
};

const bulkRejectSuggestedEvents = async (ids: SuggestedEventId[]) => {
	const parsedIds = z.array(suggestedEventIdSchema.shape.id).parse(ids);

	try {
		await db
			.update(suggestedEvents)
			.set({ status: "rejected" })
			.where(inArray(suggestedEvents.id, parsedIds));
	} catch (err) {
		const message = (err as Error).message ?? "Error, please try again";
		console.error(message);
		throw { error: message };
	}
};
