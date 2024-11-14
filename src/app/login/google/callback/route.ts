import {
	generateSessionToken,
	createSession,
	setSessionTokenCookie,
} from "@/lib/auth";
import { google } from "@/lib/auth";
import { cookies } from "next/headers";
import { decodeIdToken } from "arctic";

import type { OAuth2Tokens } from "arctic";
import { db } from "@/lib/db";
import { eq } from "drizzle-orm";
import { usersTable } from "@/lib/db/schema";
import { z } from "zod";

export async function GET(request: Request): Promise<Response> {
	const url = new URL(request.url);
	const code = url.searchParams.get("code");
	const state = url.searchParams.get("state");
	const cookieStore = await cookies();
	const storedState = cookieStore.get("google_oauth_state")?.value ?? null;
	const codeVerifier = cookieStore.get("google_code_verifier")?.value ?? null;

	if (
		code === null ||
		state === null ||
		storedState === null ||
		codeVerifier === null
	) {
		return new Response(null, {
			status: 400,
		});
	}

	if (state !== storedState) {
		return new Response(null, {
			status: 400,
		});
	}

	let tokens: OAuth2Tokens;
	try {
		tokens = await google.validateAuthorizationCode(code, codeVerifier);
	} catch (e) {
		// Invalid code or client credentials
		return new Response(null, { status: 400 });
	}
	const idToken = tokens.idToken();
	const claimsUnparsed = decodeIdToken(idToken);

	const accessToken = tokens.accessToken();
	const accessTokenExpiresAt = tokens.accessTokenExpiresAt();

	const claimsResult = z
		.object({
			sub: z.string(),
			name: z.string(),
			picture: z.string().url().optional(),
			email: z.string().email(),
		})
		.safeParse(claimsUnparsed);

	if (!claimsResult.success) {
		return new Response(null, { status: 400 });
	}

	const claims = claimsResult.data;
	const { sub: googleUserId, name: username, email } = claims;

	const existingUser = await getUserFromGoogleId(googleUserId);

	if (existingUser) {
		const sessionToken = generateSessionToken();
		const session = await createSession({
			token: sessionToken,
			userId: existingUser.id,
			googleAccessToken: accessToken,
			googleAccessTokenExpiresAt: accessTokenExpiresAt,
			googleRefreshToken: tokens.hasRefreshToken()
				? tokens.refreshToken()
				: null,
		});
		await setSessionTokenCookie(sessionToken, session.expiresAt);
		return new Response(null, {
			status: 302,
			headers: {
				Location: "/",
			},
		});
	}

	const user = await createUser({ googleUserId, username, email });

	const sessionToken = generateSessionToken();
	const session = await createSession({
		token: sessionToken,
		userId: user.id,
		googleAccessToken: accessToken,
		googleAccessTokenExpiresAt: accessTokenExpiresAt,
		googleRefreshToken: tokens.hasRefreshToken() ? tokens.refreshToken() : null,
	});
	await setSessionTokenCookie(sessionToken, session.expiresAt);
	return new Response(null, {
		status: 302,
		headers: {
			Location: "/",
		},
	});
}

function getUserFromGoogleId(googleUserId: string) {
	return db.query.usersTable.findFirst({
		where: eq(usersTable.googleId, googleUserId),
	});
}

async function createUser({
	googleUserId,
	username,
	email,
}: { googleUserId: string; username: string; email: string }) {
	const [user] = await db
		.insert(usersTable)
		.values({
			googleId: googleUserId,
			name: username,
			email,
		})
		.returning();
	return user;
}
