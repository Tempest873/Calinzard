"use client";
import { Button } from "@/components/ui/button";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger,
	DropdownMenuLabel,
	DropdownMenuSeparator,
	DropdownMenuGroup,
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
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
	BadgeCheck,
	Bell,
	ChevronsUpDown,
	CreditCard,
	LogOut,
} from "lucide-react";
import { redirect } from "next/navigation";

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
	const { mutate: signOut, isPending } = trpc.auth.signOut.useMutation({
		onSuccess: () => {
			redirect("/sign-in");
		},
	});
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
								<SidebarMenuButton
									size="lg"
									className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
								>
									<Avatar className="h-8 w-8 rounded-lg">
										<AvatarImage src={user.image || ""} alt={user.name || ""} />
										<AvatarFallback className="rounded-lg">
											{user.name?.slice(0, 2).toUpperCase() || "U"}
										</AvatarFallback>
									</Avatar>
									<div className="grid flex-1 text-left text-sm leading-tight">
										<span className="truncate font-semibold">{user.name}</span>
										<span className="truncate text-xs">{user.email}</span>
									</div>
									<ChevronsUpDown className="ml-auto h-4 w-4" />
								</SidebarMenuButton>
							</DropdownMenuTrigger>
							<DropdownMenuContent
								className="w-[--radix-dropdown-menu-trigger-width] min-w-56 rounded-lg"
								side="top"
								align="start"
								sideOffset={4}
							>
								<DropdownMenuLabel className="p-0 font-normal">
									<div className="flex items-center gap-2 px-1 py-1.5 text-left text-sm">
										<Avatar className="h-8 w-8 rounded-lg">
											<AvatarImage
												src={user.image || ""}
												alt={user.name || ""}
											/>
											<AvatarFallback className="rounded-lg">
												{user.name?.slice(0, 2).toUpperCase() || "U"}
											</AvatarFallback>
										</Avatar>
										<div className="grid flex-1 text-left text-sm leading-tight">
											<span className="truncate font-semibold">
												{user.name}
											</span>
											<span className="truncate text-xs">{user.email}</span>
										</div>
									</div>
								</DropdownMenuLabel>
								<DropdownMenuSeparator />
								<DropdownMenuGroup>
									<DropdownMenuItem>
										<BadgeCheck className="mr-2 h-4 w-4" />
										Account
									</DropdownMenuItem>
									<DropdownMenuItem>
										<CreditCard className="mr-2 h-4 w-4" />
										Billing
									</DropdownMenuItem>
									<DropdownMenuItem>
										<Bell className="mr-2 h-4 w-4" />
										Notifications
									</DropdownMenuItem>
								</DropdownMenuGroup>
								<DropdownMenuSeparator />
								<DropdownMenuItem
									onClick={() => signOut()}
									disabled={isPending}
								>
									<LogOut className="mr-2 h-4 w-4" />
									{isPending ? "Signing out..." : "Sign out"}
								</DropdownMenuItem>
							</DropdownMenuContent>
						</DropdownMenu>
					</SidebarMenuItem>
				</SidebarMenu>
			</SidebarFooter>
		</Sidebar>
	);
}
