import { extractEventsFromEmail } from "@/lib/api/gmails/extractEventsFromEmail";
import { getGmailsAfterDate } from "@/lib/api/gmails/getGmailsAfterDate";
import { db } from "@/lib/db";
import {
	type NewEmail,
	type NewSuggestedEvent,
	emails,
	suggestedEvents,
} from "@/lib/db/schema";
import { z } from "zod";
import { createTRPCRouter, protectedProcedure } from "../init";

export const gmailsRouter = createTRPCRouter({
	processGmailsAfterDate: protectedProcedure
		.input(
			z.object({
				startDate: z.date(),
				maxResults: z.number().optional().default(75),
			}),
		)
		.mutation(
			async ({ input: { startDate, maxResults }, ctx: { session, user } }) => {
				const gmails = await getGmailsAfterDate({
					token: session.googleAccessToken,
					maxResults,
					date: startDate,
				});
				const insertedEmails = await db
					.insert(emails)
					.values(
						gmails.map((email) => ({
							id: email.id ?? undefined,
							subject: email.subject,
							content: email.content,
							sender: email.from,
							receivedAt: email.receivedAt,
							// links: JSON.stringify(email.links),
							userId: user.id,
						})),
					)
					.returning();
				// const extractedEvents: NewSuggestedEvent[] = [];
				const insertedEvents: NewSuggestedEvent[] = [];
				for (const email of gmails.map((email) => ({
					...email,
					userId: user.id,
					receivedAt: new Date(email.receivedAt),
				}))) {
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
			},
		),
});
