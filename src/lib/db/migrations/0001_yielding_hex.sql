ALTER TABLE "emails_sessions" RENAME TO "sessions";--> statement-breakpoint
ALTER TABLE "emails_user" RENAME TO "user";--> statement-breakpoint
ALTER TABLE "emails_emails" RENAME TO "emails";--> statement-breakpoint
ALTER TABLE "emails_suggested_events" RENAME TO "suggested_events";--> statement-breakpoint
ALTER TABLE "emails_saved_events" RENAME TO "saved_events";--> statement-breakpoint
ALTER TABLE "emails_schedules" RENAME TO "schedules";--> statement-breakpoint
ALTER TABLE "user" DROP CONSTRAINT "emails_user_email_unique";--> statement-breakpoint
ALTER TABLE "user" DROP CONSTRAINT "emails_user_googleId_unique";--> statement-breakpoint
ALTER TABLE "sessions" DROP CONSTRAINT "emails_sessions_userId_emails_user_id_fk";
--> statement-breakpoint
ALTER TABLE "saved_events" DROP CONSTRAINT "emails_saved_events_suggested_event_id_emails_suggested_events_id_fk";
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "sessions" ADD CONSTRAINT "sessions_userId_user_id_fk" FOREIGN KEY ("userId") REFERENCES "public"."user"("id") ON DELETE no action ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "saved_events" ADD CONSTRAINT "saved_events_suggested_event_id_suggested_events_id_fk" FOREIGN KEY ("suggested_event_id") REFERENCES "public"."suggested_events"("id") ON DELETE cascade ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
ALTER TABLE "user" ADD CONSTRAINT "user_email_unique" UNIQUE("email");--> statement-breakpoint
ALTER TABLE "user" ADD CONSTRAINT "user_googleId_unique" UNIQUE("googleId");