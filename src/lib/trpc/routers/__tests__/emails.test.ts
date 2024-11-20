import { db } from "@/lib/db";
import { type Email, emails } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { beforeEach, describe, expect, it } from "vitest";
import { createCaller, createTestContext } from "../../test/helpers";

describe("emails router", () => {
	beforeEach(async () => {
		await db.delete(emails);
	});

	describe("getUnprocessedEmails", () => {
		it("should return only unprocessed emails for the user", async () => {
			const ctx = await createTestContext();
			const caller = createCaller(ctx);

			const now = new Date();
			const testEmails = [
				{
					id: "unprocessed-1",
					subject: "Test Email 1",
					content: "Content 1",
					sender: "sender@test.com",
					userId: ctx.user.id,
					receivedAt: now,
					processedByEventExtractorAt: null,
					createdAt: now,
					updatedAt: now,
				},
				{
					id: "processed-1",
					subject: "Test Email 2",
					content: "Content 2",
					sender: "sender@test.com",
					userId: ctx.user.id,
					receivedAt: now,
					processedByEventExtractorAt: now,
					createdAt: now,
					updatedAt: now,
				},
				// Add email for different user to test filtering
				{
					id: "other-user-1",
					subject: "Test Email 3",
					content: "Content 3",
					sender: "sender@test.com",
					userId: 999,
					receivedAt: now,
					processedByEventExtractorAt: null,
					createdAt: now,
					updatedAt: now,
				},
			] satisfies Email[];

			await db.insert(emails).values(testEmails);

			const result = await caller.emails.getUnprocessedEmails();

			expect(result).toHaveLength(1);
			expect(result[0].id).toBe("unprocessed-1");
			expect(result[0].userId).toBe(ctx.user.id);
			expect(result[0].processedByEventExtractorAt).toBeNull();
		});

		it("should return empty array when no unprocessed emails exist", async () => {
			const ctx = await createTestContext();
			const caller = createCaller(ctx);

			const result = await caller.emails.getUnprocessedEmails();
			expect(result).toEqual([]);
		});
	});

	describe("extractSuggestedEventsFromEmailById", () => {
		it("should extract events and update email status", async () => {
			const ctx = await createTestContext();
			const caller = createCaller(ctx);

			const now = new Date();
			const testEmail = {
				id: "extract-test-1",
				subject: "Meeting Tomorrow",
				content: "Let's meet tomorrow at 2 PM",
				sender: "sender@test.com",
				userId: ctx.user.id,
				receivedAt: now,
				processedByEventExtractorAt: null,
				createdAt: now,
				updatedAt: now,
			} satisfies Email;

			await db.insert(emails).values(testEmail);

			const result = await caller.emails.extractSuggestedEventsFromEmailById({
				id: "extract-test-1",
			});
			console.log(result);

			expect(result).toBeDefined();
			expect(Array.isArray(result)).toBe(true);

			const updatedEmail = await db.query.emails.findFirst({
				where: eq(emails.id, "extract-test-1"),
			});

			expect(updatedEmail).toBeDefined();
			expect(updatedEmail?.processedByEventExtractorAt).toBeInstanceOf(Date);
		});

		it("should throw error for non-existent email", async () => {
			const ctx = await createTestContext();
			const caller = createCaller(ctx);

			await expect(
				caller.emails.extractSuggestedEventsFromEmailById({
					id: "non-existent",
				}),
			).rejects.toThrow();
		});
	});

	describe("getEmailById", () => {
		it("should return email by id", async () => {
			const ctx = await createTestContext();
			const caller = createCaller(ctx);

			const now = new Date();
			const testEmail = {
				id: "get-test-1",
				subject: "Test Email",
				content: "Test Content",
				sender: "test@example.com",
				userId: ctx.user.id,
				receivedAt: now,
				processedByEventExtractorAt: null,
				createdAt: now,
				updatedAt: now,
			} satisfies Email;

			await db.insert(emails).values(testEmail);

			const result = await caller.emails.getEmailById({
				id: "get-test-1",
			});

			expect(result).toBeDefined();
			expect(result?.id).toBe("get-test-1");
			expect(result?.subject).toBe("Test Email");
			expect(result?.userId).toBe(ctx.user.id);
		});

		it("should return undefined for email belonging to different user", async () => {
			const ctx = await createTestContext();
			const caller = createCaller(ctx);

			const now = new Date();
			const testEmail = {
				id: "other-user-email",
				subject: "Test Email",
				content: "Test Content",
				sender: "test@example.com",
				userId: 999,
				receivedAt: now,
				processedByEventExtractorAt: null,
				createdAt: now,
				updatedAt: now,
			} satisfies Email;

			await db.insert(emails).values(testEmail);

			const result = await caller.emails.getEmailById({
				id: "other-user-email",
			});

			expect(result).toBeUndefined();
		});

		it("should return undefined for non-existent email", async () => {
			const ctx = await createTestContext();
			const caller = createCaller(ctx);

			const result = await caller.emails.getEmailById({
				id: "non-existent",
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
				id: "extract-direct-1",
				subject: "Meeting Tomorrow",
				content: "Let's meet tomorrow at 2 PM",
				sender: "test@example.com",
				userId: ctx.user.id,
				receivedAt: now,
				processedByEventExtractorAt: null,
				createdAt: now,
				updatedAt: now,
			} satisfies Email;

			await db.insert(emails).values(testEmail);

			const result =
				await caller.emails.extractSuggestedEventsFromEmail(testEmail);

			expect(result).toBeDefined();
			expect(Array.isArray(result)).toBe(true);

			const updatedEmail = await db.query.emails.findFirst({
				where: eq(emails.id, "extract-direct-1"),
			});

			expect(updatedEmail).toBeDefined();
			expect(updatedEmail?.processedByEventExtractorAt).toBeInstanceOf(Date);
		});

		it("should handle emails with no extractable events", async () => {
			const ctx = await createTestContext();
			const caller = createCaller(ctx);

			const now = new Date();
			const testEmail = {
				id: "no-events-1",
				subject: "Random Subject",
				content: "No date or time information here",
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
			expect(result).toHaveLength(0);
		});

		it("should extract events with correct content", async () => {
			const ctx = await createTestContext();
			const caller = createCaller(ctx);

			const now = new Date();
			const testEmail = {
				id: "extract-test-1",
				subject: "Meeting Tomorrow",
				content: "Let's meet tomorrow at 2 PM",
				sender: "test@example.com",
				userId: ctx.user.id,
				receivedAt: now,
				processedByEventExtractorAt: null,
				createdAt: now,
				updatedAt: now,
			} satisfies Email;

			await db.insert(emails).values(testEmail);

			const result =
				await caller.emails.extractSuggestedEventsFromEmail(testEmail);

			expect(result).toBeDefined();
			expect(Array.isArray(result)).toBe(true);
			if (result.length > 0) {
				expect(result[0]).toMatchObject({
					title: expect.stringContaining("Meeting"),
				});
			}
		});
	});
});
