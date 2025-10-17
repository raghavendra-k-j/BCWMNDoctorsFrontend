import { cn } from "@/ui/utils/cn";

export function AdminHeaderContainer({ children, className }: { children: React.ReactNode; className?: string }) {
    return (
        <div className={cn("bg-surface border-b border-default flex justify-between items-center px-6 py-2 min-h-[52px]", className)}>
            {children}
        </div>
    );
}

export function AdminFlexHeaderContainer({ children, className }: { children: React.ReactNode; className?: string }) {
    return (
        <div className={cn("bg-surface border-b border-default flex flex-col", className)}>
            {children}
        </div>
    );
}


export function AdminFlexHeaderTitleContainer({ children, className }: { children: React.ReactNode; className?: string }) {
    return (
        <div className={cn("flex items-center px-6 py-2 min-h-[52px]", className)}>
            {children}
        </div>
    );
}