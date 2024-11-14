import type { inferRouterOutputs } from "@trpc/server";
import { createTRPCRouter } from "../init";
import { emailsRouter } from "./emails";
import { gmailsRouter } from "./gmail";
import { savedEventsRouter } from "./savedEvents";
import { schedulesRouter } from "./schedules";
import { suggestedEventsRouter } from "./suggestedEvents";
import { authRouter } from "./auth";
import { userRouter } from "./user";

export const appRouter = createTRPCRouter({
	suggestedEvents: suggestedEventsRouter,
	savedEvents: savedEventsRouter,
	schedules: schedulesRouter,
	emails: emailsRouter,
	gmails: gmailsRouter,
	auth: authRouter,
	users: userRouter,
});

export type RouterOutputs = inferRouterOutputs<AppRouter>;

export type AppRouter = typeof appRouter;
