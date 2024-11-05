import type { NewSuggestedEvent } from "@/lib/db/schema";
import type { NewEmail } from "@/lib/db/schema/emails";
import { env } from "@/lib/env.mjs";
import { createOpenAI as createGroq } from "@ai-sdk/openai";
import { generateObject } from "ai";
import { parseDate } from "chrono-node";
import { z } from "zod";

const MODEL_CHAR_LIMIT = 32000; // Adjust this value based on the model's limit

function truncateContent(content: string, limit: number): string {
	if (content.length <= limit) return content;
	return `${content.slice(0, limit)}... [Content truncated due to length]`;
}