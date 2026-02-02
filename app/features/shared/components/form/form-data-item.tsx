import * as React from "react";
import { cn } from "@/ui/utils/cn";

export function FormDataItem({
    className,
    label,
    labelClassName,
    value,
    valueClassName,
}: {
    className?: string;
    label: React.ReactNode;
    labelClassName?: string;
    value: React.ReactNode;
    valueClassName?: string;
}) {
    return (
        <div className={cn(className)}>
            <div className={cn("text-sm-m font-medium text-secondary", labelClassName)}>
                {label}
            </div>
            <div className={cn("text-sm text-default wrap-break-word", valueClassName)}>
                {value == null || value === "" ? "-" : value}
            </div>
        </div>
    );
}

export default FormDataItem;
