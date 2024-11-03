import { db } from "@/lib/db/index";
import {
	type SuggestedEventId,
	suggestedEventIdSchema,
	suggestedEvents,
} from "@/lib/db/schema/suggestedEvents";
import { eq } from "drizzle-orm";

export const getSuggestedEvents = async () => {
	const rows = await db.select().from(suggestedEvents);
	const s = rows;
	return { suggestedEvents: s };
};

export const getPendingSuggestedEvents = async () => {
	const rows = await db
		.select()
		.from(suggestedEvents)
		.where(eq(suggestedEvents.status, "pending"));
	return { pendingSuggestedEvents: rows };
};

export const getSuggestedEventById = async (id: SuggestedEventId) => {
	const { id: suggestedEventId } = suggestedEventIdSchema.parse({ id });
	const [row] = await db
		.select()
		.from(suggestedEvents)
		.where(eq(suggestedEvents.id, suggestedEventId));
	if (row === undefined) return {};
	const s = row;
	return { suggestedEvent: s };
};