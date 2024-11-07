import {
	acceptSuggestedEvent,
	bulkAcceptSuggestedEvents,
	bulkRejectSuggestedEvents,
	createSuggestedEvent,
	deleteSuggestedEvent,
	rejectSuggestedEvent,
	updateSuggestedEvent,
} from "@/lib/api/suggestedEvents/mutations";
import {
	getPendingSuggestedEvents,
	getSuggestedEventById,
	getSuggestedEvents,
} from "@/lib/api/suggestedEvents/queries";
import {
	insertSuggestedEventParams,
	suggestedEventIdSchema,
	updateSuggestedEventParams,
} from "@/lib/db/schema/suggestedEvents";
import { z } from "zod";
import { baseProcedure, createTRPCRouter } from "../init";

export const suggestedEventsRouter = createTRPCRouter({
	getSuggestedEvents: baseProcedure.query(async () => {
		return getSuggestedEvents();
	}),
	getPendingSuggestedEvents: baseProcedure.query(async () => {
		return getPendingSuggestedEvents();
	}),
	getSuggestedEventById: baseProcedure
		.input(suggestedEventIdSchema)
		.query(async ({ input }) => {
			return getSuggestedEventById(input.id);
		}),
	createSuggestedEvent: baseProcedure
		.input(insertSuggestedEventParams)
		.mutation(async ({ input }) => {
			return createSuggestedEvent(input);
		}),
	updateSuggestedEvent: baseProcedure
		.input(updateSuggestedEventParams)
		.mutation(async ({ input }) => {
			return updateSuggestedEvent(input.id, input);
		}),
	deleteSuggestedEvent: baseProcedure
		.input(suggestedEventIdSchema)
		.mutation(async ({ input }) => {
			return deleteSuggestedEvent(input.id);
		}),

	acceptSuggestedEvent: baseProcedure
		.input(suggestedEventIdSchema)
		.mutation(async ({ input }) => {
			return acceptSuggestedEvent(input.id);
		}),
	bulkAcceptSuggestedEvents: baseProcedure
		.input(z.object({ ids: z.array(suggestedEventIdSchema.shape.id) }))
		.mutation(async ({ input: { ids } }) => {
			return bulkAcceptSuggestedEvents(ids);
		}),
	rejectSuggestedEvent: baseProcedure
		.input(suggestedEventIdSchema)
		.mutation(async ({ input }) => {
			return rejectSuggestedEvent(input.id);
		}),
	bulkRejectSuggestedEvents: baseProcedure
		.input(z.object({ ids: z.array(suggestedEventIdSchema.shape.id) }))
		.mutation(async ({ input: { ids } }) => {
			return bulkRejectSuggestedEvents(ids);
		}),
});
