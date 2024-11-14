import { db } from "@/lib/db/index";
import { emails } from "@/lib/db/schema/emails";
import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { createTRPCRouter, protectedProcedure } from "../init";

export const emailsRouter = createTRPCRouter({
	getEmails: protectedProcedure.query(async ({ ctx: { user } }) => {
		const allEmails = await db
			.select()
			.from(emails)
			.where(eq(emails.userId, user.id));
		return allEmails;
	}),
	getEmailById: protectedProcedure
		.input(z.object({ id: z.string() }))
		.query(async ({ input: { id }, ctx: { user } }) => {
			const maybeEmail = await db.query.emails.findFirst({
				where: and(eq(emails.id, id), eq(emails.userId, user.id)),
			});
			return maybeEmail;
		}),
});
