import { Logo } from "@/components/Logo";
import {
	Sidebar,
	SidebarContent,
	SidebarGroup,
	SidebarGroupContent,
	SidebarGroupLabel,
	SidebarMenu,
	SidebarMenuButton,
	SidebarMenuItem,
} from "@/components/ui/sidebar";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { Toaster } from "@/components/ui/sonner";
import { getCurrentSession } from "@/lib/auth";
import { TRPCProvider } from "@/lib/trpc/client";
import {
	BookmarkIcon,
	CalendarIcon,
	CogIcon,
	HomeIcon,
	MailIcon,
	RocketIcon,
	UserIcon,
} from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";

export default async function AppLayout({
	children,
}: {
	children: React.ReactNode;
}) {
	const { session } = await getCurrentSession();
	if (!session) redirect("/sign-in");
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
						<AppSidebar />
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

const items = [
	{
		title: "Home",
		url: "/dashboard",
		icon: HomeIcon,
	},
	{
		title: "Account",
		url: "/account",
		icon: UserIcon,
	},
	{
		title: "Settings",
		url: "/settings",
		icon: CogIcon,
	},
	{
		title: "Launch",
		url: "/launch",
		icon: RocketIcon,
	},
	{
		title: "Emails",
		url: "/emails",
		icon: MailIcon,
	},
	{
		title: "Suggested Events",
		url: "/suggested-events",
		icon: CalendarIcon,
	},
	{
		title: "Saved Events",
		url: "/saved-events",
		icon: BookmarkIcon,
	},
];

export function AppSidebar() {
	return (
		<Sidebar>
			<SidebarContent>
				<SidebarGroup>
					<SidebarGroupLabel>Application</SidebarGroupLabel>
					<SidebarGroupContent>
						<SidebarMenu>
							{items.map((item) => (
								<SidebarMenuItem key={item.title}>
									<SidebarMenuButton asChild>
										<a href={item.url}>
											<item.icon />
											<span>{item.title}</span>
										</a>
									</SidebarMenuButton>
								</SidebarMenuItem>
							))}
						</SidebarMenu>
					</SidebarGroupContent>
				</SidebarGroup>
			</SidebarContent>
		</Sidebar>
	);
}
