/**
 * Schedules Router
 * Handles operations for user schedules and calendar organization.
 * Manages the retrieval and organization of user-specific schedules.
 */

import { db } from "@/lib/db/index";
import { schedules } from "@/lib/db/schema/schedules";
import { eq } from "drizzle-orm";
import { createTRPCRouter, protectedProcedure } from "../init";

/**
 * Schedules Router Configuration
 * Provides endpoints for managing user schedules.
 */
export const schedulesRouter = createTRPCRouter({
	/**
	 * Get Schedules
	 * Retrieves all schedules for the current user.
	 */
	getSchedules: protectedProcedure.query(async ({ ctx: { user } }) => {
		const allSchedules = await db
			.select()
			.from(schedules)
			.where(eq(schedules.userId, user.id));
		return allSchedules;
	}),
});
