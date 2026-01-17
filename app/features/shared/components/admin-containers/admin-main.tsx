import { cn } from "@/ui/utils/cn";
import { Slot } from "@radix-ui/react-slot";
import clsx from "clsx";

// Used for scrollable main content area in admin pages
export function AdminScrollableMain({ children, className, asChild }: { children: React.ReactNode, className?: string, asChild?: boolean }) {
    const Comp = asChild ? Slot : "main";
    return (<Comp className={clsx("flex-1 overflow-y-auto", className)}>
        {children}
    </Comp>);
}


/**
 * Admin Main Component, Used to Place the Content in the Main Area of the Admin Page
 */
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


// Used for non scrollable main content area in admin pages
export function AdminFixedMain({ children, className, asChild }: { children: React.ReactNode, className?: string, asChild?: boolean }) {
    const Comp = asChild ? Slot : "main";
    return (<Comp className={clsx("flex-1 overflow-hidden flex flex-col", className)}>
        {children}
    </Comp>);
}