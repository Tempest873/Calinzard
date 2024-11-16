import { db } from "@/lib/db/index";
import { type SavedEvent, savedEvents } from "@/lib/db/schema/savedEvents";
import { suggestedEvents } from "@/lib/db/schema/suggestedEvents";
import { TRPCError } from "@trpc/server";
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
	getUnprocessedSavedEvents: protectedProcedure.query(
		async ({ ctx: { user } }) => {
			const rows = await db
				.select({ savedEvent: savedEvents, suggestedEvent: suggestedEvents })
				.from(savedEvents)
				.leftJoin(
					suggestedEvents,
					eq(savedEvents.suggestedEventId, suggestedEvents.id),
				)
				.where(
					and(
						eq(savedEvents.status, "unprocessed"),
						eq(savedEvents.userId, user.id),
					),
				);

			const s = rows.map((r) => ({
				...r.savedEvent,
				suggestedEvent: r.suggestedEvent,
			}));
			return { unprocessedSavedEvents: s };
		},
	),
	getSavedEventById: protectedProcedure
		.input(z.object({ id: z.string() }))
		.query(async ({ input: { id: savedEventId }, ctx: { user } }) => {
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
	exportSavedEvent: protectedProcedure
		.input(z.object({ id: z.string() }))
		.mutation(async ({ input: { id }, ctx: { session } }) => {
			const matchingSavedEvent = await db.query.savedEvents.findFirst({
				where: eq(savedEvents.id, id),
			});
			if (!matchingSavedEvent)
				throw new TRPCError({
					code: "NOT_FOUND",
					message: "Saved event not found",
				});
			await db
				.update(savedEvents)
				.set({ status: "unprocessed" })
				.where(eq(savedEvents.id, id));
			await addEventsToCalendar({
				userToken: session.googleAccessToken,
				events: [matchingSavedEvent],
			});
			return { savedEvents: matchingSavedEvent };
		}),
	bulkExportSavedEvents: protectedProcedure
		.input(z.object({ ids: z.array(z.string()) }))
		.mutation(async ({ input: { ids }, ctx: { session } }) => {
			const selectedSavedEvents = await db.query.savedEvents.findMany({
				where: inArray(savedEvents.id, ids),
			});
			await db
				.update(savedEvents)
				.set({ status: "unprocessed" })
				.where(inArray(savedEvents.id, ids));
			await addEventsToCalendar({
				userToken: session.googleAccessToken,
				events: selectedSavedEvents,
			});
			return { savedEvents: selectedSavedEvents };
		}),
});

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
