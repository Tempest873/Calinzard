/**
 * Authentication and User Management Schema
 * This module defines the database schema for user authentication and session management.
 */

import { integer, pgTable, serial, text, timestamp } from "drizzle-orm/pg-core";
import { z } from "zod";
import type { InferSelectModel } from "drizzle-orm";

/**
 * Users Table Schema
 * Stores core user information and authentication details.
 *
 * @property id - Auto-incrementing primary key
 * @property email - User's email address (unique)
 * @property name - User's display name (optional)
 * @property googleId - Google OAuth unique identifier
 */
export const usersTable = pgTable("users", {
	id: serial().primaryKey(),
	email: text().notNull().unique(),
	// hashedPassword: text(),
	name: text(),
	googleId: text().unique().notNull(),
});

/**
 * Sessions Table Schema
 * Manages active user sessions and OAuth tokens.
 *
 * @property id - Unique session identifier
 * @property userId - Foreign key reference to users table
 * @property expiresAt - Session expiration timestamp
 * @property googleAccessToken - Current Google OAuth access token
 * @property googleRefreshToken - Google OAuth refresh token for token renewal
 * @property googleAccessTokenExpiresAt - Expiration time of the current access token
 */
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
});

/**
 * Authentication Validation Schema
 * Defines validation rules for user authentication data.
 * Used for input validation during authentication processes.
 */
export const authenticationSchema = z.object({
	email: z.string().email().min(5).max(64),
	password: z
		.string()
		.min(4, { message: "must be at least 4 characters long" })
		.max(15, { message: "cannot be more than 15 characters long" }),
});

/**
 * User Update Validation Schema
 * Defines validation rules for updating user profile information.
 */
export const updateUserSchema = z.object({
	name: z.string().min(3).optional(),
	email: z.string().min(4).optional(),
});

// Type definitions for better type safety across the application
export type User = InferSelectModel<typeof usersTable>;
export type Session = InferSelectModel<typeof sessionsTable>;
export type UsernameAndPassword = z.infer<typeof authenticationSchema>;
