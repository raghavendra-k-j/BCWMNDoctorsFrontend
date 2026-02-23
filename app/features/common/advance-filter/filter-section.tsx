// ─── FilterSection ───────────────────────────────────────────────────────────
export function FilterSection({
    label,
    count,
    children,
}: {
    label: string;
    count?: number;
    children: React.ReactNode;
}) {
    return (
        <>
            <div className="p-4 flex flex-col gap-3 border-b border-default last:border-b-0 last:pb-0">
                <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-secondary uppercase tracking-widest">
                        {label}
                    </span>

                    {typeof count === "number" && count > 0 && (
                        <span className="bg-primary-50 text-primary-700 rounded-full px-2 py-0.5 text-[10px] font-bold">
                            {count}
                        </span>
                    )}
                </div>

                {children}
            </div>
        </>
    );
}