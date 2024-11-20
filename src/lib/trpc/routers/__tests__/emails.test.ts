import { db } from "@/lib/db";
import { type Email, emails } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { beforeEach, describe, expect, it } from "vitest";
import { createCaller, createTestContext } from "../../test/helpers";

describe("emails router", () => {
	describe("getUnprocessedEmails", () => {
		it("should return only unprocessed emails for the user", async () => {
			const ctx = await createTestContext();
			const caller = createCaller(ctx);

			// Insert test emails with all required fields
			await db.insert(emails).values([
				{
					id: "test-1",
					subject: "Test Email 1",
					content: "Content 1",
					sender: "sender@test.com",
					userId: ctx.user.id,
					receivedAt: new Date(),
					processedByEventExtractorAt: null,
				},
				{
					id: "test-2",
					subject: "Test Email 2",
					content: "Content 2",
					sender: "sender@test.com",
					userId: ctx.user.id,
					receivedAt: new Date(),
					processedByEventExtractorAt: new Date(),
				},
			]);

			const result = await caller.emails.getUnprocessedEmails();
			expect(result).toHaveLength(1);
			expect(result[0].id).toBe("test-1");
		});
	});

	describe("extractSuggestedEventsFromEmailById", () => {
		it("should extract events and update email status", async () => {
			const ctx = await createTestContext();
			const caller = createCaller(ctx);

			// Insert test email
			await db.insert(emails).values({
				subject: "Meeting Tomorrow",
				content: "Let's meet tomorrow at 2 PM",
				sender: "sender@test.com",
				userId: ctx.user.id,
				processedByEventExtractorAt: null,
				receivedAt: new Date(),
			});

			const result = await caller.emails.extractSuggestedEventsFromEmailById({
				id: "test-1",
			});

			expect(result).toBeDefined();

			// Verify email was marked as processed
			const updatedEmail = await db.query.emails.findFirst({
				where: eq(emails.id, "test-1"),
			});
			expect(updatedEmail?.processedByEventExtractorAt).toBeTruthy();
		});
	});

	describe("getEmailById", () => {
		it("should return email by id", async () => {
			const ctx = await createTestContext();
			const caller = createCaller(ctx);

			// Insert test email
			await db.insert(emails).values({
				subject: "Test Email",
				content: "Test Content",
				sender: "test@example.com",
				userId: ctx.user.id,
				receivedAt: new Date(),
				processedByEventExtractorAt: null,
			});

			const result = await caller.emails.getEmailById({
				id: "email-1",
			});

			expect(result).toBeDefined();
			expect(result?.subject).toBe("Test Email");
		});

		it("should return null for email belonging to different user", async () => {
			const ctx = await createTestContext();
			const caller = createCaller(ctx);

			// Insert test email with different userId
			await db.insert(emails).values({
				id: "email-1",
				subject: "Test Email",
				content: "Test Content",
				sender: "test@example.com",
				userId: 999,
				receivedAt: new Date(),
				processedByEventExtractorAt: null,
			});

			const result = await caller.emails.getEmailById({
				id: "email-1",
			});

			expect(result).toBeUndefined();
		});
	});

	describe("extractSuggestedEventsFromEmail", () => {
		it("should extract events and mark email as processed", async () => {
			const ctx = await createTestContext();
			const caller = createCaller(ctx);

			const now = new Date();
			const testEmail = {
				id: "email-1",
				subject: "Meeting Tomorrow",
				content: "Let's meet tomorrow at 2 PM",
				sender: "test@example.com",
				userId: ctx.user.id,
				receivedAt: now,
				processedByEventExtractorAt: null,
				createdAt: now,
				updatedAt: now,
			} satisfies Email;

			const result =
				await caller.emails.extractSuggestedEventsFromEmail(testEmail);

			expect(result).toBeDefined();
			expect(Array.isArray(result)).toBe(true);

			// Verify email was marked as processed
			const updatedEmail = await db.query.emails.findFirst({
				where: eq(emails.id, "email-1"),
			});
			expect(updatedEmail?.processedByEventExtractorAt).toBeTruthy();
		});
	});
});
