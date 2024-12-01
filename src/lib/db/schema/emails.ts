/**
 * Email Management Schema
 * Defines the structure for storing and processing user emails.
 */

import { nanoid } from "@/lib/utils";
import { type InferSelectModel, sql } from "drizzle-orm";
import {
	integer,
	pgTable,
	text,
	timestamp,
	varchar,
} from "drizzle-orm/pg-core";
import { z } from "zod";

/**
 * Emails Table Schema
 * Stores and tracks emails for event extraction and processing.
 * 
 * @property id - Unique identifier generated using nanoid
 * @property subject - Email subject line
 * @property content - Full email content/body
 * @property sender - Email sender address
 * @property receivedAt - Timestamp when email was received
 * @property userId - Foreign key to the users table
 * @property processedByEventExtractorAt - Timestamp of event extraction processing
 * @property createdAt - Record creation timestamp
 * @property updatedAt - Record last update timestamp
 */
export const emails = pgTable("emails", {
	id: varchar("id", { length: 191 })
		.primaryKey()
		.$defaultFn(() => nanoid()),
	subject: text("subject").notNull(),
	content: text("content").notNull(),
	sender: text("sender").notNull(),
	receivedAt: timestamp("received_at").notNull(),
	// links: text("links").notNull(),
	userId: integer("user_id").notNull(),

	processedByEventExtractorAt: timestamp("processed_by_event_extractor_at"),

	createdAt: timestamp("created_at").notNull().default(sql`now()`),
	updatedAt: timestamp("updated_at").notNull().default(sql`now()`),
});

/**
 * Email Selection Validation Schema
 * Defines the structure and validation rules for email records.
 * Used for type safety when querying and processing emails.
 */
export const selectEmailSchema = z.object({
	id: z.string(),
	subject: z.string(),
	content: z.string(),
	sender: z.string(),
	receivedAt: z.date(),
	userId: z.number(),
	processedByEventExtractorAt: z.date().nullable(),
	createdAt: z.date(),
	updatedAt: z.date(),
});

// Type definition for better type safety across the application
export type Email = InferSelectModel<typeof emails>;
