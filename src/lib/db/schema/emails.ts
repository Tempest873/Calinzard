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
import { createSelectSchema } from "drizzle-zod";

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

export const selectEmailSchema = createSelectSchema(emails);

export type Email = typeof emails.$inferSelect;
export type NewEmail = typeof emails.$inferInsert;

// this type infers the return from getEmails() - meaning it will include any joins
export type CompleteEmail = RouterOutputs["emails"]["getEmails"][number];
