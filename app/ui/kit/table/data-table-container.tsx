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
    <div className={cn("bg-surface border border-default ", className)}>
      {children}
    </div>
  );
};

export default DataTableContainer;