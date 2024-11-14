import EmailList from "@/components/emails/EmailList";
import { HydrateClient, trpc } from "@/lib/trpc/server";

export default async function Emails() {
	void trpc.emails.getEmails.prefetch();

	return (
		<HydrateClient>
			<main>
				<div className="flex justify-between">
					<h1 className="my-2 font-semibold text-2xl">Emails</h1>
				</div>
				<EmailList />
			</main>
		</HydrateClient>
	);
}
