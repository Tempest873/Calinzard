"use client";
import { Button } from "@/components/ui/button";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
	Sidebar,
	SidebarContent,
	SidebarFooter,
	SidebarGroup,
	SidebarGroupContent,
	SidebarGroupLabel,
	SidebarMenu,
	SidebarMenuButton,
	SidebarMenuItem,
} from "@/components/ui/sidebar";
import type { User } from "@/lib/db/schema/auth";
import { trpc } from "@/lib/trpc/client";
import {
	BookmarkIcon,
	CalendarIcon,
	ChevronUp,
	CogIcon,
	HomeIcon,
	MailIcon,
	RocketIcon,
	User2,
	UserIcon,
} from "lucide-react";

const items = [
	{
		title: "Home",
		url: "/dashboard",
		icon: HomeIcon,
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
];

export function AppSidebar({ user }: { user: User }) {
	const { mutate: signOut, isPending } = trpc.auth.signOut.useMutation();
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

			<SidebarFooter>
				<SidebarMenu>
					<SidebarMenuItem>
						<DropdownMenu>
							<DropdownMenuTrigger asChild>
								<SidebarMenuButton>
									<User2 className="h-4 w-4" />
									<span>User Settings</span>
									<ChevronUp className="ml-auto h-4 w-4" />
								</SidebarMenuButton>
							</DropdownMenuTrigger>
							<DropdownMenuContent side="top" align="start">
								<DropdownMenuItem className="flex flex-col items-start">
									<span className="text-muted-foreground text-xs">User ID</span>
									<span className="font-medium">{user.id}</span>
								</DropdownMenuItem>
								<DropdownMenuItem>
									<Button
										variant="ghost"
										onClick={() => signOut()}
										disabled={isPending}
									>
										{isPending ? "Signing out..." : "Sign out"}
									</Button>
								</DropdownMenuItem>
							</DropdownMenuContent>
						</DropdownMenu>
					</SidebarMenuItem>
				</SidebarMenu>
			</SidebarFooter>
		</Sidebar>
	);
}
