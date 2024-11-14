import { deleteSessionTokenCookie, invalidateSession } from "@/lib/auth";
import { TRPCError } from "@trpc/server";
import { createTRPCRouter, protectedProcedure } from "../init";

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
