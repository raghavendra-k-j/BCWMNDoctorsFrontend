import clsx from "clsx";

export function FixedAdminMain({ children, className }: { children: React.ReactNode, className?: string }) {
    return (<main className={clsx("flex-1 overflow-hidden relative", className)}>
        {children}
    </main>);
}