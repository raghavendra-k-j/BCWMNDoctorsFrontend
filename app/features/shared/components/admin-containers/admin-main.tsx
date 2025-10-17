import clsx from "clsx";
import { Slot } from "@radix-ui/react-slot";

// Used for scrollable main content area in admin pages
export function AdminScrollableMain({ children, className, asChild }: { children: React.ReactNode, className?: string, asChild?: boolean }) {
    const Comp = asChild ? Slot : "main";
    return (<Comp className={clsx("flex-1 overflow-y-auto", className)}>
        {children}
    </Comp>);
}


// Used for non scrollable main content area in admin pages
export function AdminFixedMain({ children, className, asChild }: { children: React.ReactNode, className?: string, asChild?: boolean }) {
    const Comp = asChild ? Slot : "main";
    return (<Comp className={clsx("flex-1 overflow-hidden flex flex-col", className)}>
        {children}
    </Comp>);
}