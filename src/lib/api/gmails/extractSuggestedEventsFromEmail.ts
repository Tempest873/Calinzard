import type { NewSuggestedEvent, SuggestedEvent } from "@/lib/db/schema";
import type { Email } from "@/lib/db/schema/emails";
import { env } from "@/lib/env";
import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { createOpenAI as createGroq, createOpenAI } from "@ai-sdk/openai";
import { TRPCError } from "@trpc/server";
import { generateObject, JSONParseError, TypeValidationError } from "ai";
import { parseDate } from "chrono-node";
import { z } from "zod";
import { encode, decode } from "gpt-tokenizer";
import { format } from "date-fns";

const API_TOKEN_LIMIT = 12_000;

const groq = createGroq({
	baseURL: "https://api.groq.com/openai/v1",
	apiKey: env.GROQ_API_KEY,
});

const google = createGoogleGenerativeAI({
	apiKey: env.GOOGLE_GENERATIVE_AI_API_KEY,
});

const openAI = createOpenAI({
	apiKey: env.OPENAI_API_KEY,
});

function splitContentIntoChunks({
	content,
	tokenLimit,
}: { content: string; tokenLimit: number }): string[] {
	if (!content) return [];

	const tokens = encode(content);
	if (tokens.length <= tokenLimit) return [content];
	const chunks: string[] = [];
	let currentChunk: number[] = [];

	for (const token of tokens) {
		if (currentChunk.length >= tokenLimit) {
			chunks.push(decode(currentChunk));
			currentChunk = [];
		}
		currentChunk.push(token);
	}

	if (currentChunk.length > 0) {
		chunks.push(decode(currentChunk));
	}

	return chunks;
}

async function processEmailChunk(
	chunk: string,
	metadata: Omit<Email, "content">,
) {
	const plaintextPrompt = `
You will be given an email with metadata and content. Your task is to read the content and identify any events or meetings mentioned, then extract information about these events. Do not attempt to calculate dates or times. Instead, include relevant excerpts from the original text for dates and times. These will be processed by an external library.

Here is the email metadata:
<email_metadata>
Subject: ${metadata.subject}
Sender: ${metadata.sender}
Received At: ${format(metadata.receivedAt, "MMM d, yyyy 'at' h:mm a")}
</email_metadata>

And here is the email content:
<email_content>
${chunk}
</email_content>

Follow these steps:

1. Carefully read the email content.

2. Identify any mentions of events or meetings. Look for keywords such as "meeting", "event", "conference", "appointment", "party", "invited", etc.

3. For each event identified, extract the following information:
   - Event Name
   - Organization (if mentioned)
   - Sender
   - Location
   - Start Time (include the relevant excerpt from the original text)
   - End Time (include the relevant excerpt from the original text, if mentioned)
   - Description (list of relevant details)
   - Registration Link (if mentioned, can find from metadata too if needed)

4. For dates and times, do not attempt to calculate or interpret them. Instead, include the relevant excerpts from the original text exactly as they appear.

5. If no events or meetings are mentioned in the email, return "N/A" for all fields.

6. Present your findings in the following format:

<event>
title: [Event name or "N/A"]
senderOrg: [Organization or person's name or "N/A"]
location: [Location or "N/A"]
startTime: [Relevant excerpt for start time or "N/A"]
endTime: [Relevant excerpt for end time or "N/A"]
description: [Description of the event with relevant details or "N/A"]
registrationLink: [Registration link or "N/A"]
</event>

If multiple events are mentioned, provide information for each event in separate <event> tags.

Remember, if there are no events mentioned in the email, your output should be:

<event>
title: "N/A"
senderOrg: "N/A"
location: "N/A"
startTime: "N/A"
endTime: "N/A"
description: "N/A"
registrationLink: "N/A"
</event>

Ensure that your output strictly follows the format specified above, as it will be parsed programmatically.
`;

	const { object } = await generateObject({
		model: openAI("gpt-3.5-turbo"),
		output: "array",
		schema: z.object({
			title: z.string(),
			senderOrg: z.string(),
			location: z.string(),
			startTime: z.string(),
			endTime: z.string(),
			description: z.string(),
			registrationLink: z.string(),
		}),
		prompt: plaintextPrompt,
	});

	return object;
}

export async function extractSuggestedEventsFromEmail(
	email: Email,
): Promise<SuggestedEvent[]> {
	try {
		const { content, ...metadata } = email;
		if (!content) return [];
		const chunks = splitContentIntoChunks({
			content,
			tokenLimit: API_TOKEN_LIMIT,
		});
		if (chunks.length === 0) return [];

		const chunkResults = await Promise.all(
			chunks.map((chunk) => processEmailChunk(chunk, metadata)),
		);

		const allSuggestedEventsFromChunks = chunkResults.flat();
		const allUniqueSuggestedEvents = Array.from(
			allSuggestedEventsFromChunks
				.reduce<
					Map<string, Awaited<ReturnType<typeof processEmailChunk>>[number]>
				>((acc, event) => {
					const eventKey = `${event.title}-${event.startTime}-${event.endTime}`;
					if (!acc.has(eventKey)) {
						acc.set(eventKey, event);
					}
					return acc;
				}, new Map())
				.values(),
		);

		const events: NewSuggestedEvent[] = allUniqueSuggestedEvents
			.map((event): NewSuggestedEvent | null => {
				try {
					const isNamelessOrNoTime =
						event.title === "N/A" ||
						event.startTime === "N/A" ||
						event.endTime === "N/A";
					if (isNamelessOrNoTime) return null;

					return {
						...event,
						startTime: parseDate(event.startTime),
						endTime: parseDate(event.endTime),
					};
				} catch (err) {
					console.error("Failed to parse event:", err);
					return null;
				}
			})
			.filter((event) => event !== null);

		return events;
	} catch (error) {
		if (error instanceof TypeValidationError) {
			throw new TRPCError({
				code: "BAD_REQUEST",
				message: `Invalid output from LLM: ${error.message}`,
			});
		}
		if (error instanceof JSONParseError) {
			throw new TRPCError({
				code: "BAD_REQUEST",
				message: `Failed to parse LLM response: ${error.message}`,
			});
		}
		throw new TRPCError({
			code: "INTERNAL_SERVER_ERROR",
			message: `Unknown error occurred: ${error}`,
		});
	}
}
