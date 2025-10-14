export function AdminDataTableContainer({ children }: { children: React.ReactNode }) {
    return (
        <div className="p-4">
            <div className="bg-surface shadow-sm rounded">
                {children}
            </div>
        </div>
    );
}