import { processGmailsAfterDate } from "@/lib/api/gmails";
import { getUserAuth } from "@/lib/auth/utils";
import { baseProcedure, createTRPCRouter } from "../init";
import { z } from "zod";

export const launchRouter = createTRPCRouter({
	launchEmails: baseProcedure
		.input(z.object({ startDate: z.date() }))
		.mutation(async ({ input }) => {
			const { session } = await getUserAuth();
			if (!session) {
				throw new Error("User not authenticated");
			}
			const { emails, events } = await processGmailsAfterDate({
				token: session.user.googleAccessToken,
				date: input.startDate,
			});
			return { emails, events };
		}),
});
