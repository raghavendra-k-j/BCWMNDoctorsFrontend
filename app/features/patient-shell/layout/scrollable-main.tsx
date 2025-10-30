import clsx from "clsx";

export function ScrollableMain({ children, className }: { children: React.ReactNode, className?: string }) {
    return (<main className={clsx("flex-1 overflow-y-auto relative", className)}>
        {children}
    </main>);
}