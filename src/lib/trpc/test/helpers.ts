import { db } from "@/lib/db";
import {
	type Session,
	type User,
	emails,
	savedEvents,
	schedules,
	suggestedEvents,
	usersTable,
} from "@/lib/db/schema";
import { createCallerFactory } from "../init";
import { appRouter } from "../routers/_app";

export const TEST_USER: User = {
	id: 1,
	email: "test@example.com",
	name: "Test User",
	googleId: "test-google-id",
};

export const TEST_SESSION: Session = {
	id: "test-session-id",
	userId: TEST_USER.id,
	expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
	googleAccessToken: "test-google-token",
	googleRefreshToken: "test-google-refresh-token",
	googleAccessTokenExpiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
};

export async function createTestContext(
	options: {
		session?: Session | null;
		user?: User | null;
	} = {},
) {
	const session = options.session ?? TEST_SESSION;
	const user = options.user ?? TEST_USER;

	return {
		session,
		user,
	};
}

export const createCaller = createCallerFactory(appRouter);
