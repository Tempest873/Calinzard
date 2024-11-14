import { getUserAuth } from "@/lib/auth/utils";
import UserSettings from "./UserSettings";

export default async function Account() {
	const { session } = await getUserAuth();

	return (
		<main>
			<h1 className="my-4 font-semibold text-2xl">Account</h1>
			<div className="space-y-4">
				<UserSettings session={session} />
			</div>
		</main>
	);
}
