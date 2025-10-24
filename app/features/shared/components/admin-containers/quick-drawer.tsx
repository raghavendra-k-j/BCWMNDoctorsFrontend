export function QuickDrawerHeader({ title, description }: { title: string; description?: string }) {
    return (<div className="px-4 py-2 border-b border-default">
        <h1 className="text-lg font-bold">{title}</h1>
        {description && <p className="text-sm text-secondary">{description}</p>}
    </div>);
}

export function QuickDrawerFooter({ children }: { children: React.ReactNode }) {
    return (<div className="px-4 py-2 border-t border-default flex gap-2 justify-end">
        {children}
    </div>);
}


export function QuickDrawerBody({ children }: { children: React.ReactNode }) {
    return (<div className="flex-1 overflow-y-auto p-4">
        {children}
    </div>);
}