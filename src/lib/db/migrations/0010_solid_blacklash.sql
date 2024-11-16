UPDATE "suggested_events" SET "status" = 'unprocessed' WHERE "status" = 'pending';--> statement-breakpoint
UPDATE "saved_events" SET "status" = 'unprocessed' WHERE "status" = 'pending';--> statement-breakpoint
ALTER TABLE "suggested_events" ALTER COLUMN "status" SET DEFAULT 'unprocessed';--> statement-breakpoint
ALTER TABLE "saved_events" ALTER COLUMN "status" SET DEFAULT 'unprocessed';