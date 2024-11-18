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
import type { SavedEvent } from "@/lib/db/schema";
import { trpc } from "@/lib/trpc/client";
import {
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
	CheckIcon,
	ChevronDown,
	Loader2,
	MoreHorizontal,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

const columnHelper = createColumnHelper<SavedEvent>();

export const columns = [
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
	columnHelper.accessor("title", {
		header: ({ column }) => (
			<Button
				variant="ghost"
				onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
			>
				Title
				<ArrowUpDown className="ml-2 h-4 w-4" />
			</Button>
		),
	}),
	columnHelper.accessor("startTime", {
		header: "Start Date",
		cell: ({ getValue }) => {
			const value = getValue();
			if (!value) return "N/A";
			return <div>{format(new Date(value), "PP 'at' p")}</div>;
		},
	}),
	columnHelper.accessor("endTime", {
		header: "End Date",
		cell: ({ getValue }) => {
			const value = getValue();
			if (!value) return "N/A";
			return <div>{format(new Date(value), "PP 'at' p")}</div>;
		},
	}),
	columnHelper.accessor("location", {
		header: "Location",
	}),
	columnHelper.display({
		id: "actions",
		enableHiding: false,
		cell: ({ row }) => {
			const event = row.original;
			const utils = trpc.useUtils();

			const { mutate: exportSavedEvent, isPending: isExporting } =
				trpc.savedEvents.exportSavedEvent.useMutation({
					onSuccess: async ({ htmlLink }) => {
						await utils.savedEvents.getSavedEvents.invalidate();
						toast.success(
							<div className="flex flex-col gap-2">
								<span>Exported event!</span>
								<Button variant="linkHover1" asChild>
									<a
										href={htmlLink}
										className="text-sm"
										target="_blank"
										rel="noreferrer"
									>
										View in Calendar
									</a>
								</Button>
							</div>,
						);
					},
					onError: (error) => {
						toast.error("Error exporting event", {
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
									onClick={() => exportSavedEvent({ id: event.id })}
									disabled={isExporting}
								>
									<span className="sr-only">Export event</span>
									{isExporting ? (
										<Loader2 className="h-4 w-4 animate-spin" />
									) : (
										<CheckIcon className="h-4 w-4" />
									)}
								</Button>
							</TooltipTrigger>
							<TooltipContent>
								{isExporting ? "Exporting..." : "Export Event"}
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
								onClick={() => navigator.clipboard.writeText(event.id)}
							>
								Copy event ID
							</DropdownMenuItem>
							<DropdownMenuSeparator />
							<DropdownMenuItem>View event details</DropdownMenuItem>
							<DropdownMenuItem>Edit event</DropdownMenuItem>
						</DropdownMenuContent>
					</DropdownMenu>
				</div>
			);
		},
	}),
];

export function SavedEventsTable() {
	const { data: savedEvents, isPending } =
		trpc.savedEvents.getSavedEvents.useQuery({
			withStatuses: ["unprocessed"],
		});

	const [sorting, setSorting] = useState<SortingState>([]);
	const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
	const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({});
	const [rowSelection, setRowSelection] = useState<Record<string, boolean>>({});

	const utils = trpc.useUtils();

	const { mutate: bulkExportSavedEvents, isPending: isExportingBulk } =
		trpc.savedEvents.bulkExportSavedEvents.useMutation({
			onSuccess: async ({ htmlLinks }) => {
				await utils.savedEvents.getSavedEvents.invalidate();
				toast.success(
					<div className="flex flex-col gap-2">
						<span>Exported selected events!</span>
						<div className="flex flex-col gap-1">
							{htmlLinks.map((link, index) => (
								<Button
									variant="linkHover1"
									key={index}
									asChild
									className="text-sm"
								>
									<a href={link} target="_blank" rel="noreferrer">
										View Event {index + 1} in Calendar
									</a>
								</Button>
							))}
						</div>
					</div>,
				);
			},
			onError: (error) => {
				toast.error("Error exporting selected events", {
					description: error.message,
				});
			},
		});

	const table = useReactTable({
		data: savedEvents ?? [],
		columns,
		onSortingChange: setSorting,
		onColumnFiltersChange: setColumnFilters,
		getCoreRowModel: getCoreRowModel(),
		getPaginationRowModel: getPaginationRowModel(),
		getSortedRowModel: getSortedRowModel(),
		getFilteredRowModel: getFilteredRowModel(),
		onColumnVisibilityChange: setColumnVisibility,
		onRowSelectionChange: setRowSelection,
		state: {
			sorting,
			columnFilters,
			columnVisibility,
			rowSelection,
		},
		getRowId: (row) => row.id,
	});

	const selectedEventIds = Object.keys(rowSelection);

	return (
		<div className="w-full">
			<div className="flex items-center py-4">
				<Input
					placeholder="Filter emails..."
					value={(table.getColumn("email")?.getFilterValue() as string) ?? ""}
					onChange={(event) =>
						table.getColumn("email")?.setFilterValue(event.target.value)
					}
					className="max-w-sm"
				/>
				{selectedEventIds.length > 0 && (
					<div className="ml-4 flex gap-2">
						<TooltipProvider>
							<Tooltip>
								<TooltipTrigger>
									<Button
										variant="outline"
										size="sm"
										onClick={() =>
											bulkExportSavedEvents({ ids: selectedEventIds })
										}
										disabled={isExportingBulk}
									>
										{isExportingBulk ? (
											<Loader2 className="h-4 w-4 animate-spin" />
										) : (
											<CheckIcon className="mr-2 h-4 w-4" />
										)}
										Export Selected
									</Button>
								</TooltipTrigger>
								<TooltipContent>Export all selected events</TooltipContent>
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
				<div className="flex-1 text-muted-foreground text-sm">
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
