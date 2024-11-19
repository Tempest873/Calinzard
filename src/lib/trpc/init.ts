import { TRPCError, initTRPC } from "@trpc/server";
import { cache } from "react";
import superjson from "superjson";
import { getCurrentSession } from "../auth";
import { env } from "../env.mjs";
import { TEST_SESSION, TEST_USER } from "./test/helpers";

const isTesting = env.NODE_ENV === "test";

export const createTRPCContext = cache(async () => {
	/**
	 * @see: https://trpc.io/docs/server/context
	 */
	const { session, user } = await getCurrentSession();
	if (isTesting) {
		return { session: TEST_SESSION, user: TEST_USER };
	}
	return { session, user };
});

// Avoid exporting the entire t-object
// since it's not very descriptive.
// For instance, the use of a t variable
// is common in i18n libraries.
const t = initTRPC
	.context<Awaited<ReturnType<typeof createTRPCContext>>>()
	.create({
		/**
		 * @see https://trpc.io/docs/server/data-transformers
		 */
		transformer: superjson,
	});

// Base router and procedure helpers
export const createTRPCRouter = t.router;
export const baseProcedure = t.procedure;

const enforceUserIsAuthed = t.middleware(async ({ ctx, next }) => {
	if (!ctx.session || !ctx.user) {
		throw new TRPCError({
			code: "UNAUTHORIZED",
			message: "User not authenticated",
		});
	}

	return next({ ctx });
});

export const protectedProcedure = t.procedure.use(enforceUserIsAuthed);

export const createCallerFactory = t.createCallerFactory;
