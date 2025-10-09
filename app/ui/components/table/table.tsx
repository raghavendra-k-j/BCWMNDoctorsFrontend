import * as React from "react"

import { cn } from "@/ui/utils/cn"
import { Loader } from "lucide-react"

const Table = React.forwardRef<
  HTMLTableElement,
  React.HTMLAttributes<HTMLTableElement>
>(({ className, ...props }, ref) => (
  <div className="relative w-full overflow-auto">
    <table
      ref={ref}
      className={cn("w-full caption-bottom text-sm", className)}
      {...props}
    />
  </div>
))
Table.displayName = "Table"

const TableHeader = React.forwardRef<
  HTMLTableSectionElement,
  React.HTMLAttributes<HTMLTableSectionElement>
>(({ className, ...props }, ref) => (
  <thead ref={ref} className={cn("[&_tr]:border-b", className)} {...props} />
))
TableHeader.displayName = "TableHeader"

const TableBody = React.forwardRef<
  HTMLTableSectionElement,
  React.HTMLAttributes<HTMLTableSectionElement>
>(({ className, ...props }, ref) => (
  <tbody
    ref={ref}
    className={cn("[&_tr:last-child]:border-0", className)}
    {...props}
  />
))
TableBody.displayName = "TableBody"

const TableFooter = React.forwardRef<
  HTMLTableSectionElement,
  React.HTMLAttributes<HTMLTableSectionElement>
>(({ className, ...props }, ref) => (
  <tfoot
    ref={ref}
    className={cn(
      "border-t bg-neutral-50 font-medium [&>tr]:last:border-b-0",
      className
    )}
    {...props}
  />
))
TableFooter.displayName = "TableFooter"

const TableRow = React.forwardRef<
  HTMLTableRowElement,
  React.HTMLAttributes<HTMLTableRowElement>
>(({ className, ...props }, ref) => (
  <tr
    ref={ref}
    className={cn(
      "border-b border-default transition-colors hover:bg-neutral-50/50 data-[state=selected]:bg-primary-50",
      className
    )}
    {...props}
  />
))
TableRow.displayName = "TableRow"

const TableHead = React.forwardRef<
  HTMLTableCellElement,
  React.ThHTMLAttributes<HTMLTableCellElement>
>(({ className, ...props }, ref) => (
  <th
    ref={ref}
    className={cn(
      "h-10 px-2 text-left align-middle font-medium text-secondary bg-neutral-200 [&:has([role=checkbox])]:pr-0",
      className
    )}
    {...props}
  />
))
TableHead.displayName = "TableHead"

const TableCell = React.forwardRef<
  HTMLTableCellElement,
  React.TdHTMLAttributes<HTMLTableCellElement>
>(({ className, ...props }, ref) => (
  <td
    ref={ref}
    className={cn("p-2 align-middle [&:has([role=checkbox])]:pr-0", className)}
    {...props}
  />
))
TableCell.displayName = "TableCell"

const TableCaption = React.forwardRef<
  HTMLTableCaptionElement,
  React.HTMLAttributes<HTMLTableCaptionElement>
>(({ className, ...props }, ref) => (
  <caption
    ref={ref}
    className={cn("mt-4 text-sm text-tertiary", className)}
    {...props}
  />
))
TableCaption.displayName = "TableCaption"

interface TableLoadingProps {
  colSpan?: number
  className?: string
}

const TableLoading = React.forwardRef<
  HTMLTableRowElement,
  TableLoadingProps
>(({ colSpan = 1, className }, ref) => (
  <TableRow ref={ref} className={cn("", className)}>
    <TableCell colSpan={colSpan} className="h-24 text-center">
      <div className="flex items-center justify-center">
        <Loader className="h-4 w-4 animate-spin mr-2" />
        Loading...
      </div>
    </TableCell>
  </TableRow>
))
TableLoading.displayName = "TableLoading"

interface TableEmptyProps {
  colSpan?: number
  children?: React.ReactNode
  className?: string
}

const TableEmpty = React.forwardRef<
  HTMLTableRowElement,
  TableEmptyProps
>(({ colSpan = 1, children = "No data available", className }, ref) => (
  <TableRow ref={ref} className={cn("", className)}>
    <TableCell colSpan={colSpan} className="h-24 text-center text-muted-foreground">
      {children}
    </TableCell>
  </TableRow>
))
TableEmpty.displayName = "TableEmpty"

export {
  Table,
  TableHeader,
  TableBody,
  TableFooter,
  TableHead,
  TableRow,
  TableCell,
  TableCaption,
  TableLoading,
  TableEmpty,
}