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
		const { stdout } = await execAsync("bun run db:push", {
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
	const tableSchema = db._.schema;
	if (!tableSchema) {
		throw new Error("Table schema not found");
	}
	const queries = Object.values(tableSchema).map((table) => {
		return sql.raw(`TRUNCATE TABLE ${table.dbName} CASCADE;`);
	});

	await db.transaction(async (tx) => {
		for (const query of queries) {
			await tx.execute(query);
		}
	});
}

async function dropAllTables() {
	const tableSchema = db._.schema;
	if (!tableSchema) {
		throw new Error("Table schema not found");
	}
	const queries = Object.values(tableSchema).map((table) => {
		return sql.raw(`DROP TABLE IF EXISTS ${table.dbName} CASCADE;`);
	});
	await db.transaction(async (tx) => {
		for (const query of queries) {
			await tx.execute(query);
		}
	});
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
