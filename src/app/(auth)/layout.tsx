import { getCurrentSession } from "@/lib/auth";
import { redirect } from "next/navigation";

export default async function AuthLayout({
	children,
}: {
	children: React.ReactNode;
}) {
	const { session } = await getCurrentSession();
	if (session) redirect("/dashboard");

	return <div className="h-screen bg-muted pt-8">{children}</div>;
}
