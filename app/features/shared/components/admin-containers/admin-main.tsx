import clsx from "clsx";
import { Slot } from "@radix-ui/react-slot";

export function AdminScrollableMain({ children, className, asChild }: { children: React.ReactNode, className?: string, asChild?: boolean }) {
    const Comp = asChild ? Slot : "main";
    return (<Comp className={clsx("flex-1 overflow-y-auto relative", className)}>
        {children}
    </Comp>);
}

export function AdminFixedMain({ children, className, asChild }: { children: React.ReactNode, className?: string, asChild?: boolean }) {
    const Comp = asChild ? Slot : "main";
    return (<Comp className={clsx("flex-1 overflow-hidden flex flex-col", className)}>
        {children}
    </Comp>);
}