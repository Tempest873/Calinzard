ALTER TABLE "emails" ALTER COLUMN "user_id" TYPE integer USING (user_id::integer);--> statement-breakpoint
ALTER TABLE "saved_events" ALTER COLUMN "user_id" TYPE integer USING (user_id::integer);--> statement-breakpoint
ALTER TABLE "schedules" ALTER COLUMN "user_id" TYPE integer USING (user_id::integer);