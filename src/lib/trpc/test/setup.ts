import { exec } from "node:child_process";
import { promisify } from "node:util";
import { db } from "@/lib/db";
import { env } from "@/lib/env.mjs";
import { sql } from "drizzle-orm";
import { afterAll, afterEach, beforeAll, beforeEach, vi } from "vitest";

const execAsync = promisify(exec);

beforeAll(pushSchema);

beforeEach(() => {
	vi.clearAllMocks();
});

afterEach(truncateAllTables);

afterAll(dropAllTables);

async function pushSchema() {
	try {
		await execAsync("bun run db:push", {
			env: {
				...process.env,
				DATABASE_URL: env.TEST_DATABASE_URL,
			},
		});
	} catch (error) {
		console.error("Failed to push schema:", error);
		throw error;
	}
}

async function truncateAllTables() {
	// Disable triggers and constraints temporarily
	await db.execute(sql`DO $$ 
		BEGIN 
			EXECUTE (
				SELECT 'TRUNCATE TABLE ' || string_agg(quote_ident(tablename), ', ') || ' RESTART IDENTITY CASCADE'
				FROM pg_tables
				WHERE schemaname = 'public'
			);
		END $$;
	`);
}

async function dropAllTables() {
	// Drop all tables in a single statement, ignoring dependencies
	await db.execute(sql`DO $$ 
		BEGIN 
			EXECUTE (
				SELECT 'DROP TABLE IF EXISTS ' || string_agg(quote_ident(tablename), ', ') || ' CASCADE'
				FROM pg_tables
				WHERE schemaname = 'public'
			);
		END $$;
	`);
}

vi.mock("next/headers", () => ({
	cookies: vi.fn(() => ({
		get: vi.fn(),
		getAll: vi.fn(),
		set: vi.fn(),
		delete: vi.fn(),
		has: vi.fn(),
	})),
}));
