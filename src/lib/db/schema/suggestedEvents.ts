import { sql } from "drizzle-orm";
import { pgTable, text, timestamp, varchar } from "drizzle-orm/pg-core";
import { nanoid } from "@/lib/utils";

export const suggestedEvents = pgTable("suggested_events", {
	id: varchar("id", { length: 191 })
		.primaryKey()
		.$defaultFn(() => nanoid()),
	title: text("title").notNull(),
	description: text("description").notNull(),
	start: timestamp("start").notNull(),
	end: timestamp("end"),
	location: text("location"),
	registrationLink: text("registration_link"),
	associatedOrganization: text("associated_organization"),

	status: text("status", { enum: ["pending", "approved", "rejected"] })
		.notNull()
		.default("pending"),

	createdAt: timestamp("created_at").notNull().default(sql`now()`),
	updatedAt: timestamp("updated_at").notNull().default(sql`now()`),
});

export type SuggestedEvent = typeof suggestedEvents.$inferSelect;
export type NewSuggestedEvent = typeof suggestedEvents.$inferInsert;
