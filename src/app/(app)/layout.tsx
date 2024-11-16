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
		<main>
			<TRPCProvider>
				<div className="flex h-screen flex-col">
					{/* <header className="sticky top-0 z-50 flex min-h-14 w-full items-center border-border/40 bg-background/95 px-4 shadow backdrop-blur supports-[backdrop-filter]:bg-background/60 lg:px-6">
						<Logo />
						<nav className="ml-auto flex gap-4 sm:gap-6">
							<Link
								className="font-medium text-sm underline-offset-4 hover:underline"
								href="/sign-in"
							>
								Sign In
							</Link>
						</nav>
					</header> */}
					<SidebarProvider>
						<AppSidebar user={user} />
						<main>
							<SidebarTrigger />
							{children}
						</main>
					</SidebarProvider>
				</div>
			</TRPCProvider>

			<Toaster richColors />
		</main>
	);
}
