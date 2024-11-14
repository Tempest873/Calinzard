import { processGmailsAfterDate } from "@/lib/api/gmails";
import { z } from "zod";
import { createTRPCRouter, protectedProcedure } from "../init";

export const gmailsRouter = createTRPCRouter({
	processGmailsAfterDate: protectedProcedure
		.input(z.object({ startDate: z.date() }))
		.mutation(async ({ input: { startDate }, ctx: { session } }) => {
			const { emails, events } = await processGmailsAfterDate({
				token: session.googleAccessToken,
				date: startDate,
			});
			return { emails, events };
		}),
});
