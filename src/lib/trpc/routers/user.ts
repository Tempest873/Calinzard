import { db } from "@/lib/db";
import { usersTable } from "@/lib/db/schema";
import { TRPCError } from "@trpc/server";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { createTRPCRouter, protectedProcedure } from "../init";
export const userRouter = createTRPCRouter({
	getUserById: protectedProcedure
		.input(z.object({ id: z.number() }))
		.query(async ({ ctx: { user }, input: { id } }) => {
			const maybeUser = await db.query.usersTable.findFirst({
				where: eq(usersTable.id, id),
			});
			if (!maybeUser)
				throw new TRPCError({
					code: "NOT_FOUND",
					message: `User with id ${id} not found`,
				});
			return maybeUser;
		}),
	updateUser: protectedProcedure.mutation(async ({ ctx: { session } }) => {}),
});
