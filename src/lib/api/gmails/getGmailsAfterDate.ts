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
