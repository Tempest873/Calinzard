import { integer, serial, text, timestamp } from "drizzle-orm/pg-core";
import { z } from "zod";
import { pgTable } from "./pgTable";
import type { InferSelectModel } from "drizzle-orm";

export const usersTable = pgTable("user", {
	id: serial().primaryKey(),
	email: text().notNull().unique(),
	hashedPassword: text(),
	name: text(),
	googleId: integer().unique().notNull(),
});

export const sessionsTable = pgTable("sessions", {
	id: text().primaryKey(),
	userId: integer()
		.notNull()
		.references(() => usersTable.id),
	expiresAt: timestamp("expires_at", {
		withTimezone: true,
		mode: "date",
	}).notNull(),
	googleAccessToken: text().notNull(),
	googleRefreshToken: text(),
	googleAccessTokenExpiresAt: timestamp("google_access_token_expires_at", {
		withTimezone: true,
		mode: "date",
	}).notNull(),
	googleIdToken: text().notNull(),
});

export const authenticationSchema = z.object({
	email: z.string().email().min(5).max(64),
	password: z
		.string()
		.min(4, { message: "must be at least 4 characters long" })
		.max(15, { message: "cannot be more than 15 characters long" }),
});

export const updateUserSchema = z.object({
	name: z.string().min(3).optional(),
	email: z.string().min(4).optional(),
});

export type User = InferSelectModel<typeof usersTable>;
export type Session = InferSelectModel<typeof sessionsTable>;
export type UsernameAndPassword = z.infer<typeof authenticationSchema>;
