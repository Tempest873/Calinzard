import { db } from "@/lib/db/index";
import { scheduleIdSchema, schedules } from "@/lib/db/schema/schedules";
import { and, eq } from "drizzle-orm";
import { createTRPCRouter, protectedProcedure } from "../init";

export const schedulesRouter = createTRPCRouter({
	getSchedules: protectedProcedure.query(async ({ ctx: { user } }) => {
		const allSchedules = await db
			.select()
			.from(schedules)
			.where(eq(schedules.userId, user.id));
		return allSchedules;
	}),
	getScheduleById: protectedProcedure
		.input(scheduleIdSchema)
		.query(async ({ input, ctx: { user } }) => {
			const maybeSchedule = await db.query.schedules.findFirst({
				where: and(eq(schedules.id, input.id), eq(schedules.userId, user.id)),
			});
			return maybeSchedule;
		}),
});
