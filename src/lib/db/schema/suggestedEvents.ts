import { sql } from "drizzle-orm";
import { pgTable, text, timestamp, varchar } from "drizzle-orm/pg-core";
import { nanoid } from "@/lib/utils";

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

export type SuggestedEvent = typeof suggestedEvents.$inferSelect;
export type NewSuggestedEvent = typeof suggestedEvents.$inferInsert;
