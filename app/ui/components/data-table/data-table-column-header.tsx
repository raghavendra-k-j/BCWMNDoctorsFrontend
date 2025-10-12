import * as React from "react";
import type { Column } from "@tanstack/react-table";
import { ArrowDown, ArrowUp, ArrowUpDown, EyeOff } from "lucide-react";
import { cn } from "@/ui/utils/cn";
import { ActionPopover, ActionPopoverItem, ActionPopoverGroup, ActionPopoverDivider } from "@/ui/components/popover/action-popover";

interface DataTableColumnHeaderProps<TData, TValue>
  extends React.HTMLAttributes<HTMLDivElement> {
  column: Column<TData, TValue>;
  title: string;
  enableSorting?: boolean;
  enableHiding?: boolean;
}

export function DataTableColumnHeader<TData, TValue>({
  column,
  title,
  enableSorting = true,
  enableHiding = true,
  className,
}: DataTableColumnHeaderProps<TData, TValue>) {
  if (!column.getCanSort() || !enableSorting) {
    return <div className={cn(className)}>{title}</div>;
  }

  return (
    <div className={cn("flex items-center space-x-2", className)}>
      <ActionPopover
        trigger={
          <button
            type="button"
            className="flex items-center gap-2 bg-transparent p-0 text-inherit cursor-pointer"
            aria-label={`${title} column options`}
          >
            <span className="text-inherit">{title}</span>
            {column.getIsSorted() === "desc" ? (
              <ArrowDown className="ml-2 size-4" />
            ) : column.getIsSorted() === "asc" ? (
              <ArrowUp className="ml-2 size-4" />
            ) : (
              <ArrowUpDown className="ml-2 size-4" />
            )}
          </button>
        }
        align="start"
        sideOffset={4}
        contentClassName="w-48 p-1"
      >
        <ActionPopoverGroup title="Sorting">
          <ActionPopoverItem label="Asc" icon={ArrowUp} onClick={() => column.toggleSorting(false)} />
          <ActionPopoverItem label="Desc" icon={ArrowDown} onClick={() => column.toggleSorting(true)} />
          <ActionPopoverItem label="Clear" icon={ArrowUpDown} onClick={() => {
            if (typeof (column as any).clearSorting === "function") {
              (column as any).clearSorting();
            } else {
              column.toggleSorting(false);
              column.toggleSorting(false);
            }
          }} />
        </ActionPopoverGroup>
        {enableHiding && column.getCanHide() && (
          <>
            <ActionPopoverDivider />
            <ActionPopoverItem label="Hide" icon={EyeOff} onClick={() => column.toggleVisibility(false)} />
          </>
        )}
      </ActionPopover>
    </div>
  );
}
