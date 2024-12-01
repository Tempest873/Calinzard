/**
 * Gmail Integration Router
 * Handles Gmail API integration and email synchronization.
 * Manages the retrieval and storage of emails from Gmail.
 */

import { getGmailsAfterDate } from "@/lib/api/gmails/getGmailsAfterDate";
import { db } from "@/lib/db";
import { emails } from "@/lib/db/schema";
import { z } from "zod";
import { createTRPCRouter, protectedProcedure } from "../init";

/**
 * Gmail Router Configuration
 * Provides endpoints for Gmail integration and synchronization.
 */
export const gmailsRouter = createTRPCRouter({
	/**
	 * Insert Gmails After Date
	 * Retrieves emails from Gmail API after a specified date and stores them in the database.
	 * Maximum results defaults to 75 emails if not specified.
	 */
	insertGmailsAfterDateIntoDatabase: protectedProcedure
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
					.onConflictDoNothing()
					.returning();

				return { insertedEmails };
			},
		),
});
