import {
	bulkExportSavedEvents,
	createSavedEvent,
	deleteSavedEvent,
	updateSavedEvent,
} from "@/lib/api/savedEvents/mutations";
import { getUserAuth } from "@/lib/auth/utils";
import { db } from "@/lib/db/index";
import {
	insertSavedEventParams,
	savedEventIdSchema,
	savedEvents,
	updateSavedEventParams,
} from "@/lib/db/schema/savedEvents";
import { suggestedEvents } from "@/lib/db/schema/suggestedEvents";
import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { baseProcedure, createTRPCRouter, protectedProcedure } from "../init";

export const savedEventsRouter = createTRPCRouter({
	getSavedEvents: protectedProcedure.query(async ({ ctx }) => {
		const { user } = ctx;
		const rows = await db
			.select({ savedEvent: savedEvents, suggestedEvent: suggestedEvents })
			.from(savedEvents)
			.leftJoin(
				suggestedEvents,
				eq(savedEvents.suggestedEventId, suggestedEvents.id),
			)
			.where(eq(savedEvents.userId, user.id));
		const s = rows.map((r) => ({
			...r.savedEvent,
			suggestedEvent: r.suggestedEvent,
		}));
		return { savedEvents: s };
	}),
	getPendingSavedEvents: baseProcedure.query(async () => {
		const { session } = await getUserAuth();
		const rows = await db
			.select({ savedEvent: savedEvents, suggestedEvent: suggestedEvents })
			.from(savedEvents)
			.leftJoin(
				suggestedEvents,
				eq(savedEvents.suggestedEventId, suggestedEvents.id),
			)
			.where(
				and(
					eq(savedEvents.status, "pending"),
					eq(savedEvents.userId, session?.user.id!),
				),
			);

		const s = rows.map((r) => ({
			...r.savedEvent,
			suggestedEvent: r.suggestedEvent,
		}));
		return { pendingSavedEvents: s };
	}),
	getSavedEventById: baseProcedure
		.input(savedEventIdSchema)
		.query(async ({ input: { id } }) => {
			const { session } = await getUserAuth();
			const { id: savedEventId } = savedEventIdSchema.parse({ id });
			const [row] = await db
				.select({ savedEvent: savedEvents, suggestedEvent: suggestedEvents })
				.from(savedEvents)
				.where(
					and(
						eq(savedEvents.id, savedEventId),
						eq(savedEvents.userId, session?.user.id!),
					),
				)
				.leftJoin(
					suggestedEvents,
					eq(savedEvents.suggestedEventId, suggestedEvents.id),
				);
			if (row === undefined) return {};
			const s = { ...row.savedEvent, suggestedEvent: row.suggestedEvent };
			return { savedEvent: s };
		}),
	createSavedEvent: baseProcedure
		.input(insertSavedEventParams)
		.mutation(async ({ input }) => {
			return createSavedEvent(input);
		}),
	updateSavedEvent: baseProcedure
		.input(updateSavedEventParams)
		.mutation(async ({ input }) => {
			return updateSavedEvent(input.id, input);
		}),
	deleteSavedEvent: baseProcedure
		.input(savedEventIdSchema)
		.mutation(async ({ input }) => {
			return deleteSavedEvent(input.id);
		}),
	exportSavedEvent: baseProcedure
		.input(savedEventIdSchema)
		.mutation(async ({ input }) => {
			return bulkExportSavedEvents([input.id]);
		}),
	bulkExportSavedEvents: baseProcedure
		.input(z.object({ ids: z.array(savedEventIdSchema.shape.id) }))
		.mutation(async ({ input: { ids } }) => {
			return bulkExportSavedEvents(ids);
		}),
});
