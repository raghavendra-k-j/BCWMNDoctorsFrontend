import React from "react";
import { cn } from "@/ui/utils/cn";

interface DataTableSeparatorProps {
  className?: string;
}

const DataTableSeparator: React.FC<DataTableSeparatorProps> = ({ className }) => {
  return (
    <div className={cn("h-px bg-border-default", className)} />
  );
};

export default DataTableSeparator;