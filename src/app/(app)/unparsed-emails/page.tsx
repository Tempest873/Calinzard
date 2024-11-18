import { HydrateClient, trpc } from "@/lib/trpc/server";
import { EmailsTable } from "../emails/components/EmailsTable";

export default async function Emails() {
	void trpc.emails.getUnprocessedEmails.prefetch();

	return (
		<HydrateClient>
			<main>
				<div className="flex justify-between">
					<h1 className="my-2 font-semibold text-2xl">Emails</h1>
				</div>
				<EmailsTable />
			</main>
		</HydrateClient>
	);
}
