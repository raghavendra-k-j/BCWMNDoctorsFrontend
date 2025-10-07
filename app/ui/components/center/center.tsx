import { cn } from "@/ui/utils/cn";
import type { ReactNode } from "react";

export type CenterProps = {
    children: ReactNode;
    className?: string;
};

export function Center({ children, className }: CenterProps) {
    return (
        <div className={cn("flex items-center justify-center", className)}>
            {children}
        </div>
    );
}
