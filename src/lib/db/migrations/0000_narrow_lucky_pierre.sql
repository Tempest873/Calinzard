CREATE TABLE IF NOT EXISTS "emails_sessions" (
	"id" text PRIMARY KEY NOT NULL,
	"userId" integer NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"googleAccessToken" text NOT NULL,
	"googleRefreshToken" text,
	"google_access_token_expires_at" timestamp with time zone NOT NULL,
	"googleIdToken" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "emails_user" (
	"id" serial PRIMARY KEY NOT NULL,
	"email" text NOT NULL,
	"hashedPassword" text,
	"name" text,
	"googleId" integer NOT NULL,
	CONSTRAINT "emails_user_email_unique" UNIQUE("email"),
	CONSTRAINT "emails_user_googleId_unique" UNIQUE("googleId")
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "emails_emails" (
	"id" varchar(191) PRIMARY KEY NOT NULL,
	"subject" text NOT NULL,
	"content" text NOT NULL,
	"sender" text NOT NULL,
	"received_at" timestamp NOT NULL,
	"links" text NOT NULL,
	"user_id" varchar(256) NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "emails_suggested_events" (
	"id" varchar(191) PRIMARY KEY NOT NULL,
	"title" text NOT NULL,
	"description" text NOT NULL,
	"start" timestamp NOT NULL,
	"end" timestamp,
	"location" text,
	"registration_link" text,
	"associated_organization" text,
	"status" text DEFAULT 'pending' NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "emails_saved_events" (
	"id" varchar(191) PRIMARY KEY NOT NULL,
	"title" text NOT NULL,
	"description" text NOT NULL,
	"start" timestamp NOT NULL,
	"end" timestamp,
	"location" text,
	"registration_link" text,
	"associated_organization" text,
	"suggested_event_id" varchar(256) NOT NULL,
	"user_id" varchar(256) NOT NULL,
	"status" text DEFAULT 'pending' NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "emails_schedules" (
	"id" varchar(191) PRIMARY KEY NOT NULL,
	"title" text NOT NULL,
	"user_id" varchar(256) NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "emails_sessions" ADD CONSTRAINT "emails_sessions_userId_emails_user_id_fk" FOREIGN KEY ("userId") REFERENCES "public"."emails_user"("id") ON DELETE no action ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "emails_saved_events" ADD CONSTRAINT "emails_saved_events_suggested_event_id_emails_suggested_events_id_fk" FOREIGN KEY ("suggested_event_id") REFERENCES "public"."emails_suggested_events"("id") ON DELETE cascade ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
