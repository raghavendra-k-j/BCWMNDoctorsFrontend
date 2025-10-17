import type { ReactNode } from "react";
import { cn } from "@/ui/utils/cn";

interface InputGroupProps {
    label: string;
    children: ReactNode;
    className?: string;
    required?: boolean;
}

export function InputGroup({ label, children, className, required = false }: InputGroupProps) {
    return (
        <div className={cn("flex items-center gap-3 px-3 py-2 border border-[var(--input-border-color)] rounded-[var(--input-radius)] bg-[var(--input-bg)] hover:bg-neutral-50 transition-colors group", className)}>
            <label className="text-xs font-medium text-secondary whitespace-nowrap min-w-fit flex items-center gap-1">
                {label}
                {required && <span className="text-red-500">*</span>}
            </label>
            <div className="w-px h-5 bg-[var(--input-border-color)]"></div>
            <div className="flex-1 min-w-0">
                {children}
            </div>
        </div>
    );
}
