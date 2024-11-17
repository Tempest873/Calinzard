import { getCurrentSession } from "@/lib/auth";
import SignOutBtn from "@/components/auth/SignOutBtn";

export default async function Account() {
	const { session, user } = await getCurrentSession();
	return (
		<main className="">
			<h1 className="my-2 font-bold text-2xl">Profile</h1>
			<pre className="my-2 rounded-lg bg-secondary p-4">
				{JSON.stringify(session, null, 2)}
			</pre>
			<pre className="my-2 rounded-lg bg-secondary p-4">
				{JSON.stringify(user, null, 2)}
			</pre>
			<SignOutBtn />
		</main>
	);
}
