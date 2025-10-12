import * as React from "react";
import { Settings2 } from "lucide-react";
import { ActionPopover, ActionPopoverItem } from "@/ui/components/popover/action-popover";
import { Button } from "@/ui/components/button";
import { Checkbox } from "@/ui/components/checkbox";
import { useDataTable } from "./data-table";

export function DataTableViewOptions() {
  const { table } = useDataTable();
  
  return (
    <ActionPopover
      trigger={
        <Button variant="outline" size="sm" className="h-8">
          <Settings2 className="mr-2 h-4 w-4" />
          View
        </Button>
      }
      align="end"
      sideOffset={4}
      contentClassName="w-[200px] p-1"
    >
      <div className="px-2 py-1.5 text-sm font-semibold">Toggle columns</div>
      <div className="h-px bg-[var(--color-border-default)] my-1 mx-1" />
      {table
        .getAllColumns()
        .filter(
          (column) =>
            typeof column.accessorFn !== "undefined" && column.getCanHide()
        )
        .map((column) => {
          const columnName = column.id.replace(/([A-Z])/g, " $1").trim();
          return (
            <ActionPopoverItem
              key={column.id}
              onClick={() => column.toggleVisibility(!column.getIsVisible())}
              className="p-0 hover:bg-transparent"
            >
              <div className="flex items-center gap-2 w-full px-[var(--dropdown-item-padding-x)] py-[var(--dropdown-item-padding-y)]">
                <Checkbox
                  checked={column.getIsVisible()}
                  onCheckedChange={(value) => column.toggleVisibility(!!value)}
                  aria-label={`Toggle ${column.id}`}
                  onClick={(e) => e.stopPropagation()}
                />
                <span className="capitalize">{columnName}</span>
              </div>
            </ActionPopoverItem>
          );
        })}
    </ActionPopover>
  );
}
