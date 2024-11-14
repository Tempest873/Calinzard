import { deleteSessionTokenCookie, invalidateSession } from "@/lib/auth";
import { TRPCError } from "@trpc/server";
import { createTRPCRouter, protectedProcedure } from "../init";

export const userRouter = createTRPCRouter({
	updateUser: protectedProcedure.mutation(async ({ ctx: { session } }) => {
		
	}),
});
