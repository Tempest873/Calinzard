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
import { deleteSessionTokenCookie, invalidateSession } from "@/lib/auth";
import { TRPCError } from "@trpc/server";

export const authRouter = createTRPCRouter({
	signOut: protectedProcedure.mutation(async ({ ctx: { session } }) => {
		try {
			await invalidateSession(session.id);
			await deleteSessionTokenCookie();
		} catch (error) {
			throw new TRPCError({
				code: "INTERNAL_SERVER_ERROR",
				message: "Failed to sign out",
				cause: error,
			});
		}
	}),
});
