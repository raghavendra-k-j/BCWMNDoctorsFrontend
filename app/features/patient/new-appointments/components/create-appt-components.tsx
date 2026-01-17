import { cn } from "@/ui/utils/cn";
import type { ReactNode } from "react";

type CreateApptFooterProps = {
    children: ReactNode;
    className?: string;
};

export function CreateApptFooter({ children, className }: CreateApptFooterProps) {
    return (
        <div className={cn("flex justify-end gap-3 px-6 py-4 border-t border-default bg-surface", className)}>
            {children}
        </div>
    );
}
