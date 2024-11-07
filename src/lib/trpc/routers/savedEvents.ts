import {
	bulkExportSavedEvents,
	createSavedEvent,
	deleteSavedEvent,
	updateSavedEvent,
} from "@/lib/api/savedEvents/mutations";
import {
	getPendingSavedEvents,
	getSavedEventById,
	getSavedEvents,
} from "@/lib/api/savedEvents/queries";
import {
	insertSavedEventParams,
	savedEventIdSchema,
	updateSavedEventParams,
} from "@/lib/db/schema/savedEvents";
import { baseProcedure, createTRPCRouter } from "../init";
import { z } from "zod";

export const savedEventsRouter = createTRPCRouter({
	getSavedEvents: baseProcedure.query(async () => {
		return getSavedEvents();
	}),
	getPendingSavedEvents: baseProcedure.query(async () => {
		return getPendingSavedEvents();
	}),
	getSavedEventById: baseProcedure
		.input(savedEventIdSchema)
		.query(async ({ input }) => {
			return getSavedEventById(input.id);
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
