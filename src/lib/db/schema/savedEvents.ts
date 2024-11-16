import type { RouterOutputs } from "@/lib/trpc/routers/_app";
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

export const savedEvents = pgTable("saved_events", {
	id: varchar({ length: 191 })
		.primaryKey()
		.$defaultFn(() => nanoid()),
	title: text().notNull(),
	description: text().notNull(),
	startTime: timestamp("start_time").notNull(),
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

// Types for savedEvents - used to type API request params and within Components
export type SavedEvent = typeof savedEvents.$inferSelect;

// this type infers the return from getSavedEvents() - meaning it will include any joins
export type CompleteSavedEvent =
	RouterOutputs["savedEvents"]["getSavedEvents"]["savedEvents"][number];
