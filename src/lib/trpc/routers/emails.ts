import {
	createEmail,
	deleteEmail,
	updateEmail,
} from "@/lib/api/emails/mutations";
import { getEmailById, getEmails } from "@/lib/api/emails/queries";
import {
	emailIdSchema,
	insertEmailParams,
	updateEmailParams,
} from "@/lib/db/schema/emails";
import { baseProcedure, createTRPCRouter } from "../init";

export const emailsRouter = createTRPCRouter({
	getEmails: baseProcedure.query(async () => {
		return getEmails();
	}),
	getEmailById: baseProcedure.input(emailIdSchema).query(async ({ input }) => {
		return getEmailById(input.id);
	}),
	createEmail: baseProcedure
		.input(insertEmailParams)
		.mutation(async ({ input }) => {
			return createEmail(input);
		}),
	updateEmail: baseProcedure
		.input(updateEmailParams)
		.mutation(async ({ input }) => {
			return updateEmail(input.id, input);
		}),
	deleteEmail: baseProcedure
		.input(emailIdSchema)
		.mutation(async ({ input }) => {
			return deleteEmail(input.id);
		}),
});
