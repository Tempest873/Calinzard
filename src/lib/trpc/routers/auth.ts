/**
 * Authentication Router
 * Handles user authentication operations including sign-out functionality.
 * Protected routes require valid session tokens.
 */

import { deleteSessionTokenCookie, invalidateSession } from "@/lib/auth";
import { TRPCError } from "@trpc/server";
import { createTRPCRouter, protectedProcedure } from "../init";

/**
 * Authentication Router Configuration
 * Provides endpoints for managing user authentication state.
 */
export const authRouter = createTRPCRouter({
	/**
	 * Sign Out Procedure
	 * Invalidates the current user session and removes session cookies.
	 */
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
