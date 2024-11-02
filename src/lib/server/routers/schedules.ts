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
import { publicProcedure, router } from "@/lib/server/trpc";
