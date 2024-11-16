ALTER TABLE "emails" ALTER COLUMN "received_at" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "emails" DROP COLUMN IF EXISTS "links";