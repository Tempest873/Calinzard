import { nanoid, timestamps } from "@/lib/utils";
import { sql } from "drizzle-orm";
import {
	integer,
	pgTable,
	text,
	timestamp,
	varchar,
} from "drizzle-orm/pg-core";
import { createInsertSchema, createSelectSchema } from "drizzle-zod";
import type { z } from "zod";

export const schedules = pgTable("schedules", {
	id: varchar("id", { length: 191 })
		.primaryKey()
		.$defaultFn(() => nanoid()),
	title: text("title").notNull(),
	userId: integer("user_id").notNull(),

	createdAt: timestamp("created_at").notNull().default(sql`now()`),
	updatedAt: timestamp("updated_at").notNull().default(sql`now()`),
});

// Schema for schedules - used to validate API requests
const baseSchema = createSelectSchema(schedules).omit(timestamps);

export const insertScheduleSchema =
	createInsertSchema(schedules).omit(timestamps);
export const insertScheduleParams = baseSchema.extend({}).omit({
	id: true,
	userId: true,
});

export const scheduleIdSchema = baseSchema.pick({ id: true });
