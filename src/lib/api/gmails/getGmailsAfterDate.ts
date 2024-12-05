import { format } from "date-fns";
import { type gmail_v1, google } from "googleapis";

export async function getGmailsAfterDate({
	token,
	maxResults = 75,
	date,
}: {
	token: string;
	maxResults?: number;
	date: Date;
}) {
	const oauth2Client = new google.auth.OAuth2();
	oauth2Client.setCredentials({ access_token: token });
	const gmail = google.gmail({ version: "v1", auth: oauth2Client });

	const formattedDate = format(date, "yyyy/MM/dd");
	const {
		data: { messages },
	} = await gmail.users.messages.list({
		userId: "me",
		maxResults,
		q: `after:${formattedDate}`,
	});

	if (!messages) {
		console.log("No messages found.");
		return [];
	}

	const emails = await Promise.all(
		messages
			.map((msg) => msg.id)
			.filter((id) => id !== null && id !== undefined)
			.map(async (id) => {
				const email = await gmail.users.messages.get({
					userId: "me",
					id,
					format: "full",
				});
				return parseEmail(email.data);
			}),
	);
	return emails;
}

function parseEmail(email: gmail_v1.Schema$Message) {
	const getHeader = (name: string) =>
		email.payload?.headers?.find((header) => header.name === name)?.value ?? "";

	// const scrapeHyperlinks = (html: string): string[] => {
	// 	const urlRegex = /<a\s+(?:[^>]*?\s+)?href=(["'])(.*?)\1/gi;
	// 	const links: string[] = [];
	// 	let match: RegExpExecArray | null;

	// 	while ((match = urlRegex.exec(html)) !== null) {
	// 		links.push(match[2]);
	// 	}
	// 	return links;
	// };

	const body = getMessageBody(email.payload);
	// const links = scrapeHyperlinks(body);

	if (!email.internalDate) {
		throw new Error("No internal date found for email");
	}

	return {
		...email,
		subject: getHeader("Subject"),
		from: getHeader("From"),
		receivedAt: new Date(Number(email.internalDate)),
		content: body,
		// links: JSON.stringify(links),
	};
}

function getMessageBody(payload: gmail_v1.Schema$MessagePart | undefined) {
	if (!payload) return "";

	const singlePartMessage = payload.body?.data;
	if (singlePartMessage) {
		return decodeBody(singlePartMessage);
	}

	const multipartMessage = payload.parts;
	if (multipartMessage) {
		return getTextFromMultipartMessage(multipartMessage);
	}

	return "";
}

function getTextFromMultipartMessage(
	multipartMessage: gmail_v1.Schema$MessagePart[],
) {
	const multipartAlternativePart = multipartMessage.find(
		(part) => part.mimeType === "multipart/alternative",
	);
	if (multipartAlternativePart?.parts) {
		return getTextFromMultipartMessage(multipartAlternativePart.parts);
	}

	const plainTextPart = multipartMessage.find(
		(part) => part.mimeType === "text/plain",
	);
	if (plainTextPart?.body?.data) {
		return decodeBody(plainTextPart.body.data);
	}

	const htmlPart = multipartMessage.find(
		(part) => part.mimeType === "text/html",
	);
	if (htmlPart?.body?.data) {
		return decodeBody(htmlPart.body.data);
	}
	return "";
}

function decodeBody(data: string): string {
	const decodedStr = Buffer.from(data, "base64")
		.toString("utf-8")
		.replace(/-/g, "+")
		.replace(/_/g, "/");
	return decodedStr;
}
