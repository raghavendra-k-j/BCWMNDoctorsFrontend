import React from "react";
import { cn } from "@/ui/utils/cn";

interface DataTableContainerProps {
  children: React.ReactNode;
  className?: string;
}

const DataTableContainer: React.FC<DataTableContainerProps> = ({
  children,
  className,
}) => {
  return (
    <div className={cn("bg-surface shadow-sm", className)}>
      {children}
    </div>
  );
};

export default DataTableContainer;