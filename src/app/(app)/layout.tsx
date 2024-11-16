import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { Toaster } from "@/components/ui/sonner";
import { getCurrentSession } from "@/lib/auth";
import { TRPCProvider } from "@/lib/trpc/client";
import { redirect } from "next/navigation";
import { AppSidebar } from "./AppSidebar";

export default async function AppLayout({
	children,
}: {
	children: React.ReactNode;
}) {
	const { session, user } = await getCurrentSession();
	if (!session || !user) redirect("/sign-in");

	return (
		<TRPCProvider>
			<div className="flex min-h-screen bg-background">
				<SidebarProvider>
					<AppSidebar user={user} />
					<div className="flex min-h-screen flex-1 flex-col">
						<div className="flex h-16 items-center border-b px-4 lg:px-6">
							<SidebarTrigger />
						</div>
						<main className="container mx-auto flex-1 px-4 py-6 lg:px-8">
							{children}
						</main>
					</div>
				</SidebarProvider>
			</div>
			<Toaster richColors />
		</TRPCProvider>
	);
}
