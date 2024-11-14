import { getCurrentSession } from "@/lib/auth";
import { HydrateClient, trpc } from "@/lib/trpc/server";
import { redirect } from "next/navigation";

export default async function Account() {
	const { user } = await getCurrentSession();
	if (!user) redirect("/sign-in");
	void trpc.users.getUserById.prefetch({ id: user.id });

	return (
		<HydrateClient>
			<main>
				<h1 className="my-4 font-semibold text-2xl">Account</h1>
			</main>
		</HydrateClient>
	);
}
