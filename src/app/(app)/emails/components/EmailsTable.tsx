"use client";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
	DropdownMenu,
	DropdownMenuCheckboxItem,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "@/components/ui/table";
import {
	Tooltip,
	TooltipContent,
	TooltipProvider,
	TooltipTrigger,
} from "@/components/ui/tooltip";
import type { Email } from "@/lib/db/schema/emails";
import { trpc } from "@/lib/trpc/client";
import { useMutation } from "@tanstack/react-query";
import {
	type ColumnDef,
	type ColumnFiltersState,
	type SortingState,
	type VisibilityState,
	createColumnHelper,
	flexRender,
	getCoreRowModel,
	getFilteredRowModel,
	getPaginationRowModel,
	getSortedRowModel,
	useReactTable,
} from "@tanstack/react-table";
import { format } from "date-fns";
import {
	ArrowUpDown,
	ChevronDown,
	Loader2,
	MoreHorizontal,
	Wand2,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

const columnHelper = createColumnHelper<Email>();

const columns = [
	columnHelper.display({
		id: "select",
		header: ({ table }) => (
			<Checkbox
				checked={
					table.getIsAllPageRowsSelected() ||
					(table.getIsSomePageRowsSelected() && "indeterminate")
				}
				onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
				aria-label="Select all"
			/>
		),
		cell: ({ row }) => (
			<Checkbox
				checked={row.getIsSelected()}
				onCheckedChange={(value) => row.toggleSelected(!!value)}
				aria-label="Select row"
			/>
		),
		enableSorting: false,
		enableHiding: false,
	}),
	columnHelper.accessor("subject", {
		header: ({ column }) => (
			<Button
				variant="ghost"
				onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
			>
				Subject
				<ArrowUpDown className="ml-2 h-4 w-4" />
			</Button>
		),
	}),
	columnHelper.accessor("sender", {
		header: "From",
	}),
	columnHelper.accessor("receivedAt", {
		header: "Received",
		cell: ({ getValue }) => {
			const value = getValue();
			if (!value) return "N/A";
			return <div>{format(new Date(value), "PP 'at' p")}</div>;
		},
	}),
	columnHelper.display({
		id: "actions",
		enableHiding: false,
		cell: ({ row }) => {
			const email = row.original;
			const utils = trpc.useUtils();
			const router = useRouter();

			const { mutate: processEmail, isPending } =
				trpc.emails.extractEventsFromEmailById.useMutation({
					onSuccess: async (extractedEvents) => {
						await utils.emails.getUnprocessedEmails.invalidate();
						toast.success(`Extracted ${extractedEvents.length} events`, {
							description: (
								<div className="max-h-[200px] overflow-y-auto">
									{extractedEvents.map((event) => (
										<div key={event.id}>• {event.title}</div>
									))}
								</div>
							),
							action: {
								label: "View Suggested Events",
								onClick: () => router.push("/suggested-events"),
							},
						});
					},
					onError: (error) => {
						toast.error("Failed to process email", {
							description: error.message,
						});
					},
				});

			return (
				<div className="flex gap-2">
					<TooltipProvider>
						<Tooltip>
							<TooltipTrigger>
								<Button
									variant="ghost"
									className="h-8 w-8 p-0"
									onClick={() => processEmail({ id: email.id })}
									disabled={isPending}
								>
									<span className="sr-only">Process email</span>
									{isPending ? (
										<Loader2 className="h-4 w-4 animate-spin" />
									) : (
										<Wand2 className="h-4 w-4" />
									)}
								</Button>
							</TooltipTrigger>
							<TooltipContent>
								{isPending ? "Processing..." : "Extract events from email"}
							</TooltipContent>
						</Tooltip>
					</TooltipProvider>
					<DropdownMenu>
						<DropdownMenuTrigger asChild>
							<Button variant="ghost" className="h-8 w-8 p-0">
								<span className="sr-only">Open menu</span>
								<MoreHorizontal className="h-4 w-4" />
							</Button>
						</DropdownMenuTrigger>
						<DropdownMenuContent align="end">
							<DropdownMenuLabel>Actions</DropdownMenuLabel>
							<DropdownMenuItem
								onClick={() => navigator.clipboard.writeText(email.id)}
							>
								Copy email ID
							</DropdownMenuItem>
							<DropdownMenuSeparator />
							<DropdownMenuItem>View email details</DropdownMenuItem>
						</DropdownMenuContent>
					</DropdownMenu>
				</div>
			);
		},
	}),
];

export function EmailsTable() {
	const router = useRouter();
	const { data: emails, isPending } =
		trpc.emails.getUnprocessedEmails.useQuery();
	const utils = trpc.useUtils();

	const { mutateAsync: processEmail } =
		trpc.emails.extractEventsFromEmail.useMutation();

	const { mutate: bulkProcessEmails, isPending: isBulkProcessing } =
		useMutation({
			mutationFn: async (emails: Email[]) => {
				const results = await Promise.all(
					emails.map((email) => processEmail(email)),
				).then((results) => results.flat());
				return results;
			},
			onSuccess: async (results) => {
				await utils.emails.getUnprocessedEmails.invalidate();
				const totalEvents = results.length;

				toast.success(`Extracted ${totalEvents} events`, {
					description: (
						<div className="max-h-[200px] overflow-y-auto">
							{results.map((event) => (
								<div key={event.id}>• {event.title}</div>
							))}
						</div>
					),
					action: {
						label: "View Suggested Events",
						onClick: () => router.push("/suggested-events"),
					},
				});
			},
			onError: (error) => {
				toast.error("Failed to process some emails", {
					description: error.message,
				});
			},
		});

	const [sorting, setSorting] = useState<SortingState>([]);
	const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
	const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({});
	const [rowSelection, setRowSelection] = useState<Record<string, boolean>>({});

	const table = useReactTable({
		data: emails ?? [],
		columns,
		onSortingChange: setSorting,
		onColumnFiltersChange: setColumnFilters,
		getCoreRowModel: getCoreRowModel(),
		getPaginationRowModel: getPaginationRowModel(),
		getSortedRowModel: getSortedRowModel(),
		getFilteredRowModel: getFilteredRowModel(),
		onColumnVisibilityChange: setColumnVisibility,
		onRowSelectionChange: setRowSelection,
		state: { sorting, columnFilters, columnVisibility, rowSelection },
		getRowId: (row) => row.id,
	});

	const selectedEmailIds = Object.keys(rowSelection);

	return (
		<div className="w-full">
			<div className="flex items-center py-4">
				<Input
					placeholder="Filter emails..."
					value={(table.getColumn("subject")?.getFilterValue() as string) ?? ""}
					onChange={(event) =>
						table.getColumn("subject")?.setFilterValue(event.target.value)
					}
					className="max-w-sm"
				/>
				{selectedEmailIds.length > 0 && (
					<div className="ml-4">
						<TooltipProvider>
							<Tooltip>
								<TooltipTrigger>
									<Button
										variant="outline"
										size="sm"
										onClick={() => {
											const selectedEmails = emails?.filter((email) =>
												selectedEmailIds.includes(email.id),
											);
											if (!selectedEmails) return;
											return bulkProcessEmails(selectedEmails);
										}}
										disabled={isBulkProcessing}
									>
										{isBulkProcessing ? (
											<Loader2 className="h-4 w-4 animate-spin" />
										) : (
											<Wand2 className="mr-2 h-4 w-4" />
										)}
										Process Selected
									</Button>
								</TooltipTrigger>
								<TooltipContent>
									Extract events from all selected emails
								</TooltipContent>
							</Tooltip>
						</TooltipProvider>
					</div>
				)}
				<DropdownMenu>
					<DropdownMenuTrigger asChild>
						<Button variant="outline" className="ml-auto">
							Columns <ChevronDown className="ml-2 h-4 w-4" />
						</Button>
					</DropdownMenuTrigger>
					<DropdownMenuContent align="end">
						{table
							.getAllColumns()
							.filter((column) => column.getCanHide())
							.map((column) => {
								return (
									<DropdownMenuCheckboxItem
										key={column.id}
										className="capitalize"
										checked={column.getIsVisible()}
										onCheckedChange={(value) =>
											column.toggleVisibility(!!value)
										}
									>
										{column.id}
									</DropdownMenuCheckboxItem>
								);
							})}
					</DropdownMenuContent>
				</DropdownMenu>
			</div>
			<div className="rounded-md border">
				<Table>
					<TableHeader>
						{table.getHeaderGroups().map((headerGroup) => (
							<TableRow key={headerGroup.id}>
								{headerGroup.headers.map((header) => {
									return (
										<TableHead key={header.id}>
											{header.isPlaceholder
												? null
												: flexRender(
														header.column.columnDef.header,
														header.getContext(),
													)}
										</TableHead>
									);
								})}
							</TableRow>
						))}
					</TableHeader>
					<TableBody>
						{table.getRowModel().rows?.length ? (
							table.getRowModel().rows.map((row) => (
								<TableRow
									key={row.id}
									data-state={row.getIsSelected() && "selected"}
								>
									{row.getVisibleCells().map((cell) => (
										<TableCell key={cell.id}>
											{flexRender(
												cell.column.columnDef.cell,
												cell.getContext(),
											)}
										</TableCell>
									))}
								</TableRow>
							))
						) : (
							<TableRow>
								<TableCell
									colSpan={columns.length}
									className="h-24 text-center"
								>
									No results.
								</TableCell>
							</TableRow>
						)}
					</TableBody>
				</Table>
			</div>
			<div className="flex items-center justify-end space-x-2 py-4">
				<div className="flex-1 text-sm text-muted-foreground">
					{table.getFilteredSelectedRowModel().rows.length} of{" "}
					{table.getFilteredRowModel().rows.length} row(s) selected.
				</div>
				<div className="space-x-2">
					<Button
						variant="outline"
						size="sm"
						onClick={() => table.previousPage()}
						disabled={!table.getCanPreviousPage()}
					>
						Previous
					</Button>
					<Button
						variant="outline"
						size="sm"
						onClick={() => table.nextPage()}
						disabled={!table.getCanNextPage()}
					>
						Next
					</Button>
				</div>
			</div>
		</div>
	);
}
