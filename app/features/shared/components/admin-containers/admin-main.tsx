import { cn } from "@/ui/utils/cn";
import { Slot } from "@radix-ui/react-slot";
import clsx from "clsx";

/** Main content area that allows vertical scrolling.
 * Alias for a scrollable main element, typically used as the page root.
 * @deprecated Use `AdminMain` with `scrollable={true}` instead.
 * Code Review: COMPLETED
 * */
export function AdminScrollableMain({ children, className, asChild }: { children: React.ReactNode, className?: string, asChild?: boolean }) {
    const Comp = asChild ? Slot : "main";
    return (<Comp className={clsx("flex-1 overflow-y-auto", className)}>
        {children}
    </Comp>);
}


/** Primary layout container for admin pages, supporting scrollable and centered modes.
 * This is the preferred root component for most admin page layouts.
 * Code Review: COMPLETED
 * */
export function AdminMain({ children, className, asChild, scrollable, centered }: { children: React.ReactNode, className?: string, asChild?: boolean, scrollable?: boolean, centered?: boolean }) {
    const Comp = asChild ? Slot : "main";

    return (
        <Comp
            className={cn(
                "h-full flex-1 flex flex-col",
                scrollable ? "overflow-y-auto" : "overflow-hidden",
                className
            )}
        >
            {centered ? (
                <div className="m-auto w-full flex flex-col items-center justify-center">
                    {children}
                </div>
            ) : (
                children
            )}
        </Comp>
    );
}


/** Main content area that is fixed and does not scroll independently.
 * Use when the page should not scroll, or scrolling is localized to sub-containers.
 * @deprecated Use `AdminMain` instead.
 * Code Review: COMPLETED
 * */
export function AdminFixedMain({ children, className, asChild }: { children: React.ReactNode, className?: string, asChild?: boolean }) {
    const Comp = asChild ? Slot : "main";
    return (<Comp className={clsx("flex-1 overflow-hidden flex flex-col", className)}>
        {children}
    </Comp>);
}