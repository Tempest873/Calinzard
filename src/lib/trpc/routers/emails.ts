/**
 * Email Processing Router
 * Handles email retrieval and event extraction operations.
 * Manages the processing of emails to extract potential calendar events.
 */

import { extractSuggestedEventsFromEmail } from "@/lib/api/gmails/extractSuggestedEventsFromEmail";
import { db } from "@/lib/db/index";
import { emails, selectEmailSchema } from "@/lib/db/schema/emails";
import { suggestedEvents } from "@/lib/db/schema/suggestedEvents";
import { TRPCError } from "@trpc/server";
import { and, desc, eq, isNull } from "drizzle-orm";
import { z } from "zod";
import { createTRPCRouter, protectedProcedure } from "../init";

/**
 * Email Router Configuration
 * Provides endpoints for email management and event extraction.
 */
export const emailsRouter = createTRPCRouter({
	/**
	 * Get Unprocessed Emails
	 * Retrieves all emails that haven't been processed by the event extractor.
	 */
	getUnprocessedEmails: protectedProcedure.query(async ({ ctx: { user } }) => {
		const allUnprocessedEmails = await db.query.emails.findMany({
			where: and(
				eq(emails.userId, user.id),
				isNull(emails.processedByEventExtractorAt),
			),
			orderBy: desc(emails.receivedAt),
		});
		return allUnprocessedEmails;
	}),

	/**
	 * Get Email by ID
	 * Retrieves a specific email by its ID for the current user.
	 */
	getEmailById: protectedProcedure
		.input(z.object({ id: z.string() }))
		.query(async ({ input: { id }, ctx: { user } }) => {
			const maybeEmail = await db.query.emails.findFirst({
				where: and(eq(emails.id, id), eq(emails.userId, user.id)),
			});
			return maybeEmail;
		}),

	/**
	 * Extract Events from Email by ID
	 * Processes a specific email to extract potential calendar events.
	 */
	extractSuggestedEventsFromEmailById: protectedProcedure
		.input(z.object({ id: z.string() }))
		.mutation(async ({ input: { id }, ctx: { user } }) => {
			const maybeEmail = await db.query.emails.findFirst({
				where: and(eq(emails.id, id), eq(emails.userId, user.id)),
			});
			if (!maybeEmail) {
				throw new TRPCError({
					code: "NOT_FOUND",
					message: "Email not found",
				});
			}
			const extractedEvents = await extractSuggestedEventsFromEmail(maybeEmail);
			if (extractedEvents.length > 0) {
				await db
					.insert(suggestedEvents)
					.values(extractedEvents)
					.onConflictDoNothing();
			}
			await db
				.update(emails)
				.set({
					processedByEventExtractorAt: new Date(),
				})
				.where(eq(emails.id, id));
			return extractedEvents;
		}),

	/**
	 * Extract Events from Email
	 * Processes an email object to extract potential calendar events.
	 */
	extractSuggestedEventsFromEmail: protectedProcedure
		.input(selectEmailSchema)
		.mutation(async ({ input: email }) => {
			const extractedSuggestedEvents =
				await extractSuggestedEventsFromEmail(email);
			if (extractedSuggestedEvents.length > 0) {
				await db
					.insert(suggestedEvents)
					.values(extractedSuggestedEvents)
					.onConflictDoNothing();
			}
			await db
				.update(emails)
				.set({
					processedByEventExtractorAt: new Date(),
				})
				.where(eq(emails.id, email.id));
			return extractedSuggestedEvents;
		}),
});
