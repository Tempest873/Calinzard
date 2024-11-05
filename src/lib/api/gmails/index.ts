import { getUserAuth } from "@/lib/auth/utils";
import { db } from "@/lib/db";
import {
	type NewEmail,
	type NewSuggestedEvent,
	emails,
	suggestedEvents,
} from "@/lib/db/schema";
import { extractEventsFromEmail } from "./extractEventsFromEmail";
//import { getGmailsAfterDate } from "./getGmailsAfterDate";
export async function processGmailsAfterDate({
	token,
	maxResults = 75,
	date,
}: {
	token: string;
	maxResults?: number;
	date: Date;
}) {
	return;
}
