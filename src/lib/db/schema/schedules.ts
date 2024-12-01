/**
 * Schedules Schema
 * Manages user schedules and calendar organization.
 */

import { nanoid } from "@/lib/utils";
import { sql } from "drizzle-orm";
import {
	integer,
	pgTable,
	text,
	timestamp,
	varchar,
} from "drizzle-orm/pg-core";

/**
 * Schedules Table Schema
 * Stores user-created schedules for organizing events.
 *
 * @property id - Unique identifier generated using nanoid
 * @property title - Schedule title/name
 * @property userId - Foreign key to the users table
 * @property createdAt - Record creation timestamp
 * @property updatedAt - Record last update timestamp
 */
export const schedules = pgTable("schedules", {
	id: varchar("id", { length: 191 })
		.primaryKey()
		.$defaultFn(() => nanoid()),
	title: text("title").notNull(),
	userId: integer("user_id").notNull(),

	createdAt: timestamp("created_at").notNull().default(sql`now()`),
	updatedAt: timestamp("updated_at").notNull().default(sql`now()`),
});
