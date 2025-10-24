export function AdminSubAppBar({ children }: { children: React.ReactNode }) {
    return (
        <div className="flex flex-row justify-between items-center bg-surface shadow-xs border-b border-default px-6 py-2">
            {children}
        </div>
    );
}

export function AdminSubAppBarTitle({ children }: { children: React.ReactNode }) {
    return (
        <h1 className="text-default font-bold">{children}</h1>
    );
}

export function AdminSubAppBarActions({ children }: { children: React.ReactNode }) {
    return (
        <div className="flex flex-row items-center gap-2">
            {children}
        </div>
    );
}

