import { cn } from "@/ui/utils/cn";

/**
 * A flexible container for admin content that fills available space.
 * Use `scrollable={true}` (default) for vertical scrolling, or `scrollable={false}` for fixed content.
 * Code Review: COMPLETED
 */
export function AdminContainer({ children, className, scrollable = true }: { children: React.ReactNode, className?: string, scrollable?: boolean }) {
    return (
        <div className={cn(
            "flex-1 flex flex-col min-h-0",
            scrollable ? "overflow-y-auto overflow-x-hidden" : "overflow-hidden",
            className
        )}>
            {children}
        </div>
    );
}

/** A container that fills available space and allows vertical scrolling.
 * Use this to wrap the main body content that exceeds the viewport height.
 * @deprecated Use `AdminContainer` instead.
 * Code Review: COMPLETED
 */
export function AdminScrollableContainer({ children, className }: { children: React.ReactNode, className?: string }) {
    return (
        <div className={cn("flex-1 flex flex-col min-h-0 overflow-y-auto overflow-x-hidden", className)}>
            {children}
        </div>
    );
}

/** A container that fills available space without internal scrolling.
 * Use for fixed-height layouts or when scrolling is handled internally by children.
 * @deprecated Use `AdminContainer` with `scrollable={false}` instead.
 * Code Review: COMPLETED
 */
export function AdminFixedContainer({ children, className }: { children: React.ReactNode, className?: string }) {
    return (
        <div className={cn("flex-1 flex flex-col min-h-0 overflow-hidden", className)}>
            {children}
        </div>
    );
}
