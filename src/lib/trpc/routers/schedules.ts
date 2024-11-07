import {
	createSchedule,
	deleteSchedule,
	updateSchedule,
} from "@/lib/api/schedules/mutations";
import { getScheduleById, getSchedules } from "@/lib/api/schedules/queries";
import {
	insertScheduleParams,
	scheduleIdSchema,
	updateScheduleParams,
} from "@/lib/db/schema/schedules";
import { baseProcedure, createTRPCRouter } from "../init";

export const schedulesRouter = createTRPCRouter({
	getSchedules: baseProcedure.query(async () => {
		return getSchedules();
	}),
	getScheduleById: baseProcedure
		.input(scheduleIdSchema)
		.query(async ({ input }) => {
			return getScheduleById(input.id);
		}),
	createSchedule: baseProcedure
		.input(insertScheduleParams)
		.mutation(async ({ input }) => {
			return createSchedule(input);
		}),
	updateSchedule: baseProcedure
		.input(updateScheduleParams)
		.mutation(async ({ input }) => {
			return updateSchedule(input.id, input);
		}),
	deleteSchedule: baseProcedure
		.input(scheduleIdSchema)
		.mutation(async ({ input }) => {
			return deleteSchedule(input.id);
		}),
});
