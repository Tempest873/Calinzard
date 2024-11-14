import { extractEventsFromEmail } from "@/lib/api/gmails/extractEventsFromEmail";
import { getGmailsAfterDate } from "@/lib/api/gmails/getGmailsAfterDate";
import { db } from "@/lib/db";
import {
	type NewEmail,
	type NewSuggestedEvent,
	type Session,
	emails,
	suggestedEvents,
} from "@/lib/db/schema";
import { z } from "zod";
import { createTRPCRouter, protectedProcedure } from "../init";

export const gmailsRouter = createTRPCRouter({
	processGmailsAfterDate: protectedProcedure
		.input(z.object({ startDate: z.date() }))
		.mutation(async ({ input: { startDate }, ctx: { session } }) => {
			const { emails, events } = await processGmailsAfterDate({
				session,
				token: session.googleAccessToken,
				date: startDate,
			});
			return { emails, events };
		}),
});

async function processGmailsAfterDate({
	session,
	token,
	maxResults = 75,
	date,
}: {
	session: Session;
	token: string;
	maxResults?: number;
	date: Date;
}) {
	const gmails = await getGmailsAfterDate({ token, maxResults, date });
	const newEmails: NewEmail[] = gmails.map((email) => ({
		...email,
		userId: session?.user?.id!,
		receivedAt: new Date(email.receivedAt),
	}));
	const insertedEmails = await db.insert(emails).values(newEmails).returning();
	// const extractedEvents: NewSuggestedEvent[] = [];
	const insertedEvents: NewSuggestedEvent[] = [];
	for (const email of newEmails) {
		try {
			const extractedEvents = await extractEventsFromEmail(email);
			console.log(extractedEvents);
			if (extractedEvents.length === 0) {
				continue;
			}
			const ie = await db
				.insert(suggestedEvents)
				.values(extractedEvents)
				.returning();
			insertedEvents.push(...ie);
		} catch (error) {
			console.error(error);
		}
	}
	return { emails: insertedEmails, events: insertedEvents };
}
