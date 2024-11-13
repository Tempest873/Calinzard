import { getUserAuth } from "@/lib/auth/utils";
import { db } from "@/lib/db/index";
import {
	type SavedEvent,
	type SavedEventId,
	insertSavedEventParams,
	insertSavedEventSchema,
	savedEventIdSchema,
	savedEvents,
	updateSavedEventParams,
	updateSavedEventSchema,
} from "@/lib/db/schema/savedEvents";
import { suggestedEvents } from "@/lib/db/schema/suggestedEvents";
import { and, eq, inArray } from "drizzle-orm";
import { google } from "googleapis";
import { z } from "zod";
import { createTRPCRouter, protectedProcedure } from "../init";

export const savedEventsRouter = createTRPCRouter({
	getSavedEvents: protectedProcedure.query(async ({ ctx: { user } }) => {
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
	getPendingSavedEvents: protectedProcedure.query(async ({ ctx: { user } }) => {
		const rows = await db
			.select({ savedEvent: savedEvents, suggestedEvent: suggestedEvents })
			.from(savedEvents)
			.leftJoin(
				suggestedEvents,
				eq(savedEvents.suggestedEventId, suggestedEvents.id),
			)
			.where(
				and(eq(savedEvents.status, "pending"), eq(savedEvents.userId, user.id)),
			);

		const s = rows.map((r) => ({
			...r.savedEvent,
			suggestedEvent: r.suggestedEvent,
		}));
		return { pendingSavedEvents: s };
	}),
	getSavedEventById: protectedProcedure
		.input(savedEventIdSchema)
		.query(async ({ input: { id }, ctx: { user } }) => {
			const { id: savedEventId } = savedEventIdSchema.parse({ id });
			const [row] = await db
				.select({ savedEvent: savedEvents, suggestedEvent: suggestedEvents })
				.from(savedEvents)
				.where(
					and(
						eq(savedEvents.id, savedEventId),
						eq(savedEvents.userId, user.id),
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
	createSavedEvent: protectedProcedure
		.input(insertSavedEventParams)
		.mutation(async ({ input: savedEvent, ctx: { user } }) => {
			const newSavedEvent = insertSavedEventSchema.parse({
				...savedEvent,
				userId: user.id,
			});
			try {
				const [s] = await db
					.insert(savedEvents)
					.values(newSavedEvent)
					.returning();
				return { savedEvent: s };
			} catch (err) {
				const message = (err as Error).message ?? "Error, please try again";
				console.error(message);
				throw { error: message };
			}
		}),
	updateSavedEvent: protectedProcedure
		.input(updateSavedEventParams)
		.mutation(async ({ input: savedEvent, ctx: { user } }) => {
			const savedEventId = savedEvent.id;
			const newSavedEvent = updateSavedEventSchema.parse({
				...savedEvent,
				userId: user.id,
			});
			try {
				const [s] = await db
					.update(savedEvents)
					.set({ ...newSavedEvent, updatedAt: new Date() })
					.where(
						and(
							eq(savedEvents.id, savedEventId),
							eq(savedEvents.userId, user.id),
						),
					)
					.returning();
				return { savedEvent: s };
			} catch (err) {
				const message = (err as Error).message ?? "Error, please try again";
				console.error(message);
				throw { error: message };
			}
		}),
	deleteSavedEvent: protectedProcedure
		.input(savedEventIdSchema)
		.mutation(async ({ input: { id: savedEventId }, ctx: { user } }) => {
			try {
				const [s] = await db
					.delete(savedEvents)
					.where(
						and(
							eq(savedEvents.id, savedEventId),
							eq(savedEvents.userId, user.id),
						),
					)
					.returning();
				return { savedEvent: s };
			} catch (err) {
				const message = (err as Error).message ?? "Error, please try again";
				console.error(message);
				throw { error: message };
			}
		}),
	exportSavedEvent: protectedProcedure
		.input(savedEventIdSchema)
		.mutation(async ({ input }) => {
			return bulkExportSavedEvents([input.id]);
		}),
	bulkExportSavedEvents: protectedProcedure
		.input(z.object({ ids: z.array(savedEventIdSchema.shape.id) }))
		.mutation(async ({ input: { ids } }) => {
			return bulkExportSavedEvents(ids);
		}),
});

const bulkExportSavedEvents = async (ids: SavedEventId[]) => {
	const { session } = await getUserAuth();
	if (!session) {
		throw { error: "No user session found" };
	}
	try {
		const s = await db
			.select()
			.from(savedEvents)
			.where(inArray(savedEvents.id, ids));
		await db
			.update(savedEvents)
			.set({ status: "pending" })
			.where(inArray(savedEvents.id, ids));
		await addEventsToCalendar({
			userToken: session.user.googleAccessToken,
			events: s,
		});
		return { savedEvents: s };
	} catch (err) {
		const message = (err as Error).message ?? "Error, please try again";
		console.error(message);
		throw { error: message };
	}
};

async function addEventsToCalendar({
	userToken,
	events,
}: { userToken: string; events: SavedEvent[] }) {
	const oauth2Client = new google.auth.OAuth2();
	oauth2Client.setCredentials({ access_token: userToken });

	const calendar = google.calendar({ version: "v3", auth: oauth2Client });

	const createdEventsPromises = events.map(async (e) => {
		const event = {
			summary: e.title,
			location: e.location,
			description: e.description,
			start: { dateTime: e.start.toISOString() },
			end: {
				dateTime: (
					e.end ?? new Date(e.start.getTime() + 60 * 60 * 1000)
				).toISOString(),
			},
			status: "tentative",
			attendees: [{ email: "bmw02002turbo@gmail.com", self: true }],
		};

		try {
			const res = await calendar.events.insert({
				calendarId: "primary",
				requestBody: event,
			});
			const data = z
				.object({
					htmlLink: z.string(),
				})
				.parse(res.data);

			console.log("Potential event created:", data.htmlLink);
			return data;
		} catch (error) {
			console.error("Error creating event:", error);
			throw error;
		}
	});

	const createdEvents = await Promise.all(createdEventsPromises);
	return createdEvents;
}
