/**
 * Saved Events Schema
 * Manages user-saved events that have been processed and confirmed.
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
import { suggestedEvents } from "./suggestedEvents";

/**
 * Saved Events Table Schema
 * Stores events that users have saved to their personal calendar.
 *
 * @property id - Unique identifier generated using nanoid
 * @property title - Event title
 * @property description - Detailed event description
 * @property startTime - Event start datetime
 * @property endTime - Event end datetime
 * @property location - Physical or virtual event location
 * @property registrationLink - URL for event registration
 * @property associatedOrganization - Organization hosting the event
 * @property suggestedEventId - Reference to the original suggested event
 * @property userId - Foreign key to the users table
 * @property status - Event processing status (unprocessed/approved/rejected)
 * @property createdAt - Record creation timestamp
 * @property updatedAt - Record last update timestamp
 */
export const savedEvents = pgTable("saved_events", {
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
	suggestedEventId: varchar("suggested_event_id", { length: 256 })
		.references(() => suggestedEvents.id, { onDelete: "cascade" })
		.notNull(),
	userId: integer("user_id").notNull(),

	status: text({ enum: ["unprocessed", "approved", "rejected"] })
		.notNull()
		.default("unprocessed"),

	createdAt: timestamp("created_at").notNull().default(sql`now()`),
	updatedAt: timestamp("updated_at").notNull().default(sql`now()`),
});

export type SavedEvent = typeof savedEvents.$inferSelect;
