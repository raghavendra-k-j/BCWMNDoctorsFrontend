import { cn } from "@/ui/utils/cn";

export function AdminScrollableContainer({ children, className }: { children: React.ReactNode, className?: string }) {
    return (
        <div className={cn("flex-1 flex flex-col min-h-0 overflow-y-auto overflow-x-hidden", className)}>
            {children}
        </div>
    );
}

export function AdminFixedContainer({ children, className }: { children: React.ReactNode, className?: string }) {
    return (
        <div className={cn("flex-1 flex flex-col min-h-0 overflow-hidden", className)}>
            {children}
        </div>
    );
}
