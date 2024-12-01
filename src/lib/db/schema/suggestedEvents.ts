/**
 * Suggested Events Schema
 * Manages events extracted from emails before user confirmation.
 */

import { sql } from "drizzle-orm";
import { pgTable, text, timestamp, varchar } from "drizzle-orm/pg-core";
import { nanoid } from "@/lib/utils";

/**
 * Suggested Events Table Schema
 * Stores events automatically extracted from emails before user review.
 * 
 * @property id - Unique identifier generated using nanoid
 * @property title - Event title extracted from email
 * @property description - Detailed event description from email
 * @property startTime - Extracted event start datetime
 * @property endTime - Extracted event end datetime
 * @property location - Physical or virtual event location
 * @property registrationLink - URL for event registration if available
 * @property associatedOrganization - Organization hosting the event
 * @property status - Processing status (unprocessed/approved/rejected)
 * @property createdAt - Record creation timestamp
 * @property updatedAt - Record last update timestamp
 */
export const suggestedEvents = pgTable("suggested_events", {
	id: varchar({ length: 191 })
		.primaryKey()
		.$defaultFn(() => nanoid()),
	title: text().notNull(),
	description: text().notNull(),
	startTime: timestamp("start_time"),
	endTime: timestamp("end_time"),
	location: text(),
	registrationLink: text("registration_link"),
	associatedOrganization: text("associated_organization"),

	status: text({ enum: ["unprocessed", "approved", "rejected"] })
		.notNull()
		.default("unprocessed"),

	createdAt: timestamp("created_at").notNull().default(sql`now()`),
	updatedAt: timestamp("updated_at").notNull().default(sql`now()`),
});

/**
 * Type Definitions
 * @typedef {Object} SuggestedEvent - Type for reading suggested events
 * @typedef {Object} NewSuggestedEvent - Type for creating new suggested events
 */
export type SuggestedEvent = typeof suggestedEvents.$inferSelect;
export type NewSuggestedEvent = typeof suggestedEvents.$inferInsert;
