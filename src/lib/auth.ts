import type { Session, User } from "@/lib/db/schema/auth";
import { sha256 } from "@oslojs/crypto/sha2";
import {
	encodeBase32LowerCaseNoPadding,
	encodeHexLowerCase,
} from "@oslojs/encoding";
import { Google } from "arctic";
import { eq } from "drizzle-orm";
import { cookies } from "next/headers";
import { cache } from "react";
import { db } from "./db";
import { sessionsTable, usersTable } from "./db/schema/auth";
import { env } from "./env";

export function generateSessionToken(): string {
	const bytes = new Uint8Array(20);
	crypto.getRandomValues(bytes);
	const token = encodeBase32LowerCaseNoPadding(bytes);
	return token;
}

export async function createSession({
	token,
	userId,
	googleAccessToken,
	googleAccessTokenExpiresAt,
	googleRefreshToken,
}: {
	token: string;
	userId: number;
	googleAccessToken: string;
	googleAccessTokenExpiresAt: Date;
	googleRefreshToken: string | null;
}): Promise<Session> {
	const sessionId = encodeHexLowerCase(sha256(new TextEncoder().encode(token)));
	const session: Session = {
		id: sessionId,
		userId,
		expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * 30),
		googleAccessToken,
		googleAccessTokenExpiresAt,
		googleRefreshToken,
	};
	await db.insert(sessionsTable).values(session);
	return session;
}

export async function validateSessionToken(
	token: string,
): Promise<SessionValidationResult> {
	const sessionId = encodeHexLowerCase(sha256(new TextEncoder().encode(token)));
	const result = await db
		.select({ user: usersTable, session: sessionsTable })
		.from(sessionsTable)
		.innerJoin(usersTable, eq(sessionsTable.userId, usersTable.id))
		.where(eq(sessionsTable.id, sessionId));
	if (result.length < 1) {
		return { session: null, user: null };
	}
	const { user, session } = result[0];

	const isSessionExpired = Date.now() >= session.expiresAt.getTime();
	if (isSessionExpired) {
		await db.delete(sessionsTable).where(eq(sessionsTable.id, session.id));
		return { session: null, user: null };
	}

	const isGoogleAccessTokenExpired =
		Date.now() >= session.googleAccessTokenExpiresAt.getTime();
	if (isGoogleAccessTokenExpired) {
		if (!session.googleRefreshToken) {
			await db.delete(sessionsTable).where(eq(sessionsTable.id, session.id));
			return { session: null, user: null };
		}
		const newTokens = await google.refreshAccessToken(
			session.googleRefreshToken,
		);
		await db
			.update(sessionsTable)
			.set({
				googleAccessToken: newTokens.accessToken(),
				googleAccessTokenExpiresAt: newTokens.accessTokenExpiresAt(),
			})
			.where(eq(sessionsTable.id, session.id));
	}

	const isSessionAboutToExpire =
		Date.now() >= session.expiresAt.getTime() - 1000 * 60 * 60 * 24 * 15;
	if (isSessionAboutToExpire) {
		session.expiresAt = new Date(Date.now() + 1000 * 60 * 60 * 24 * 30);
		await db
			.update(sessionsTable)
			.set({
				expiresAt: session.expiresAt,
			})
			.where(eq(sessionsTable.id, session.id));
	}
	return { session, user };
}

export async function invalidateSession(sessionId: string): Promise<void> {
	await db.delete(sessionsTable).where(eq(sessionsTable.id, sessionId));
}

export type SessionValidationResult =
	| { session: Session; user: User }
	| { session: null; user: null };

export async function setSessionTokenCookie(
	token: string,
	expiresAt: Date,
): Promise<void> {
	const cookieStore = await cookies();
	cookieStore.set("session", token, {
		httpOnly: true,
		sameSite: "lax",
		secure: process.env.NODE_ENV === "production",
		expires: expiresAt,
		path: "/",
	});
}

export async function deleteSessionTokenCookie(): Promise<void> {
	const cookieStore = await cookies();
	cookieStore.set("session", "", {
		httpOnly: true,
		sameSite: "lax",
		secure: process.env.NODE_ENV === "production",
		maxAge: 0,
		path: "/",
	});
}

export const getCurrentSession = cache(
	async (): Promise<SessionValidationResult> => {
		const cookieStore = await cookies();
		const token = cookieStore.get("session")?.value ?? null;
		if (token === null) {
			return { session: null, user: null };
		}
		const result = await validateSessionToken(token);
		return result;
	},
);

const getBaseUrl = () => {
	if (env.VERCEL_URL) {
		return `https://${env.VERCEL_URL}`;
	}
	if (env.BASE_URL) {
		return env.BASE_URL;
	}
	return "http://localhost:3000";
};

const baseUrl = getBaseUrl();
console.log("🚀 ~ baseUrl:", baseUrl);

export const google = new Google(
	env.GOOGLE_CLIENT_ID,
	env.GOOGLE_CLIENT_SECRET,
	`${baseUrl}/login/google/callback`,
);
