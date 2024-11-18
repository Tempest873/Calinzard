import { exec } from "node:child_process";
import { promisify } from "node:util";
import { db } from "@/lib/db";
import { sql } from "drizzle-orm";
import { env } from "@/lib/env.mjs";
import { beforeAll, beforeEach, afterEach, afterAll, vi } from "vitest";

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
	const tables = await db.execute<{ table_name: string }>(sql`
    SELECT table_name 
    FROM information_schema.tables 
    WHERE table_schema = 'public'
    AND table_type = 'BASE TABLE';
  `);

	for (const table of tables) {
		await db.execute(sql.raw(`TRUNCATE TABLE "${table.table_name}" CASCADE;`));
	}
}

async function dropAllTables() {
	const tables = await db.execute<{ table_name: string }>(sql`
    SELECT table_name 
    FROM information_schema.tables 
    WHERE table_schema = 'public'
    AND table_type = 'BASE TABLE';
  `);

	for (const table of tables) {
		await db.execute(sql.raw(`DROP TABLE IF EXISTS ${table.table_name}`));
	}
}
