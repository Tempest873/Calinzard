import type { NewEmailParams } from "@/lib/db/schema";
import { type gmail_v1, google } from "googleapis";

function decodeBase64(data: string) {
	try {
		return Buffer.from(data, "base64").toString("utf-8");
	} catch (e) {
		console.error("Error decoding base64 data: ", e);
		return "";
	}
}

function formatEmailJSON(email: gmail_v1.Schema$Message): NewEmailParams {
	const getHeader = (name: string) =>
		email.payload?.headers?.find((header) => header.name === name)?.value ?? "";

	const getContentAndURL = (
		message: gmail_v1.Schema$Message,
	): {
		rawContent: string;
		links: string[];
	} => {
		// HTML scraper function to search for hyperlinks
		const scrapeHyperlinks = (html: string): string[] => {
			const urlRegex = /<a\s+(?:[^>]*?\s+)?href=(["'])(.*?)\1/gi;
			const links: string[] = [];
			let match: RegExpExecArray | null;

			while ((match = urlRegex.exec(html)) !== null) {
				links.push(match[2]);
			}
			return links;
		};

		// Helper function to extract raw message parts (text/plain or text/html)
		const getMessageBody = (
			payload: gmail_v1.Schema$MessagePart | undefined,
		): {
			body: string;
			html: string;
		} => {
			let body = "";
			let html = "";
			if (payload?.parts) {
				for (const part of payload.parts) {
					if (part.parts) {
						// Recursively extract parts if there are nested parts
						const { body: nestedBody, html: nestedHtml } = getMessageBody(part);
						body += nestedBody;
						html += nestedHtml;
					} else if (part.mimeType === "text/plain") {
						if (part.body?.data) {
							body += decodeBase64(part.body.data);
						}
					} else if (part.mimeType === "text/html") {
						if (part.body?.data) {
							html += decodeBase64(part.body.data);
						}
					}
				}
			} else if (payload?.body?.data) {
				// If there's no 'parts', just grab the data from the payload body
				body = decodeBase64(payload.body.data);
			}
			return { body, html };
		};

		// Get the payload of the message
		const payload = message.payload;
		const { body, html } = getMessageBody(payload);
		const urls = scrapeHyperlinks(html);
		return { rawContent: body, links: urls };
	};
	const { rawContent, links } = getContentAndURL(email);

	return {
		subject: getHeader("Subject"),
		content: rawContent,
		sender: getHeader("From"),
		receivedAt: new Date(Number(email.internalDate)).toISOString(),
		links: JSON.stringify(links),
	};
}