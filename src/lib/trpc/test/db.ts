import * as schema from "@/lib/db/schema";
import { testEnv } from "@/lib/trpc/test/testEnv";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";

const connectionString = testEnv.TEST_DATABASE_URL;
const client = postgres(connectionString);
export const db = drizzle(client, { schema, logger: true });
