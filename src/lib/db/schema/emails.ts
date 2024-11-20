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
import { z } from "zod";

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

// this type infers the return from getEmails() - meaning it will include any joins
export type CompleteEmail = RouterOutputs["emails"]["getEmails"][number];
