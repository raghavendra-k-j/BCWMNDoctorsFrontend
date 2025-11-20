import { cn } from "@/ui/utils/cn"

export function AdminContainer({ children, className }: { children: React.ReactNode, className?: string }) {
    return (
        <div className={cn("bg-surface shadow-sm rounded", className)}>
            {children}
        </div>
    );
}