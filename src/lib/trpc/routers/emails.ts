import { db } from "@/lib/db/index";
import { emails, selectEmailSchema } from "@/lib/db/schema/emails";
import { and, eq, isNull } from "drizzle-orm";
import { z } from "zod";
import { createTRPCRouter, protectedProcedure } from "../init";
import { extractEventsFromEmail } from "@/lib/api/gmails/extractEventsFromEmail";
import { suggestedEvents } from "@/lib/db/schema/suggestedEvents";
import { TRPCError } from "@trpc/server";

export const emailsRouter = createTRPCRouter({
	getUnprocessedEmails: protectedProcedure.query(async ({ ctx: { user } }) => {
		const allUnprocessedEmails = await db.query.emails.findMany({
			where: and(
				eq(emails.userId, user.id),
				isNull(emails.processedByEventExtractorAt),
			),
		});
		return allUnprocessedEmails;
	}),
	getEmailById: protectedProcedure
		.input(z.object({ id: z.string() }))
		.query(async ({ input: { id }, ctx: { user } }) => {
			const maybeEmail = await db.query.emails.findFirst({
				where: and(eq(emails.id, id), eq(emails.userId, user.id)),
			});
			return maybeEmail;
		}),
	extractEventsFromEmailById: protectedProcedure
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
			const extractedEvents = await extractEventsFromEmail(maybeEmail);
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
	extractEventsFromEmail: protectedProcedure
		.input(selectEmailSchema)
		.mutation(async ({ input: email }) => {
			const extractedEvents = await extractEventsFromEmail(email);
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
				.where(eq(emails.id, email.id));
			return extractedEvents;
		}),
});
