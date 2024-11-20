import { getGmailsAfterDate } from "@/lib/api/gmails/getGmailsAfterDate";
import { db } from "@/lib/db";
import { describe, expect, it, vi } from "vitest";
import { createCaller, createTestContext } from "../../test/helpers";

vi.mock("@/lib/api/gmails/getGmailsAfterDate");

describe("gmail router", () => {
	describe("insertGmailsAfterDateIntoDatabase", () => {
		it("should fetch and insert new emails", async () => {
			const ctx = await createTestContext();
			const caller = createCaller(ctx);

			const mockEmails = [
				{
					id: "gmail-1",
					subject: "Test Email",
					content: "Test Content",
					from: "sender@test.com",
					receivedAt: new Date(),
				},
			] satisfies Awaited<ReturnType<typeof getGmailsAfterDate>>;

			// Mock the Gmail API response
			vi.mocked(getGmailsAfterDate).mockResolvedValueOnce(mockEmails);

			const result = await caller.gmails.insertGmailsAfterDateIntoDatabase({
				startDate: new Date(),
				maxResults: 10,
			});

			expect(result.insertedEmails).toHaveLength(1);
			expect(result.insertedEmails[0].subject).toBe("Test Email");

			// Verify the emails were inserted into the database
			const dbEmails = await db.query.emails.findMany();
			expect(dbEmails).toHaveLength(1);
			expect(dbEmails[0].subject).toBe("Test Email");
		});
	});
});
