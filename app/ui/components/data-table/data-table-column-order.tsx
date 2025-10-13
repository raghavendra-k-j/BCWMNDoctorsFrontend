import * as React from "react";
import type { Table } from "@tanstack/react-table";
import { GripVertical, RotateCcw } from "lucide-react";
import { Button } from "@/ui/components/button";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/ui/components/drawer";

interface DataTableColumnOrderProps<TData> {
  table: Table<TData>;
}

export function DataTableColumnOrder<TData>({
  table,
}: DataTableColumnOrderProps<TData>) {
  const columns = table.getAllColumns().filter((col) => col.getCanHide());
  const [tempOrder, setTempOrder] = React.useState<string[]>([]);
  const [isOpen, setIsOpen] = React.useState(false);

  React.useEffect(() => {
    if (isOpen) {
      const currentOrder = table.getState().columnOrder;
      const allColumnIds = columns.map((col) => col.id);
      setTempOrder(currentOrder.length > 0 ? currentOrder : allColumnIds);
    }
  }, [isOpen, table, columns]);

  const handleDragStart = (index: number) => (e: React.DragEvent) => {
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/plain", index.toString());
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (targetIndex: number) => (e: React.DragEvent) => {
    e.preventDefault();
    const sourceIndex = parseInt(e.dataTransfer.getData("text/plain"));
    if (sourceIndex === targetIndex) return;

    const newOrder = [...tempOrder];
    const [removed] = newOrder.splice(sourceIndex, 1);
    newOrder.splice(targetIndex, 0, removed);
    setTempOrder(newOrder);
  };

  const handleApply = () => {
    table.setColumnOrder(tempOrder);
    setIsOpen(false);
  };

  const handleReset = () => {
    table.resetColumnOrder();
    const allColumnIds = columns.map((col) => col.id);
    setTempOrder(allColumnIds);
  };

  return (
    <Drawer open={isOpen} onOpenChange={setIsOpen}>
      <DrawerTrigger asChild>
        <Button variant="outline" size="sm" className="ml-2">
          <GripVertical className="size-4 mr-2" />
          Reorder Columns
        </Button>
      </DrawerTrigger>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>Reorder Columns</DrawerTitle>
        </DrawerHeader>
        <div className="p-4 space-y-2">
          {tempOrder.map((columnId, index) => {
            const column = columns.find((col) => col.id === columnId);
            if (!column) return null;

            return (
              <div
                key={columnId}
                draggable
                onDragStart={handleDragStart(index)}
                onDragOver={handleDragOver}
                onDrop={handleDrop(index)}
                className="flex items-center gap-2 p-3 bg-surface border border-default rounded cursor-move hover:bg-surface-hover transition-colors"
              >
                <GripVertical className="size-4 text-tertiary" />
                <span className="flex-1">
                  {typeof column.columnDef.header === "string"
                    ? column.columnDef.header
                    : columnId}
                </span>
              </div>
            );
          })}
        </div>
        <DrawerFooter className="flex flex-row gap-2">
          <Button onClick={handleReset} variant="outline" className="flex-1">
            <RotateCcw className="size-4 mr-2" />
            Reset
          </Button>
          <DrawerClose asChild>
            <Button variant="outline" className="flex-1">
              Cancel
            </Button>
          </DrawerClose>
          <Button onClick={handleApply} className="flex-1">
            Apply
          </Button>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}
