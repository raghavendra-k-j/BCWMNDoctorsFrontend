// ─── FilterSection ───────────────────────────────────────────────────────────
export function FilterSection({
    label,
    count,
    showtime,
    children,
}: {
    label?: string;
    count?: number;
    showtime?: React.ReactNode;
    children: React.ReactNode;
}) {
    return (
        <>
            <div className="p-4 flex flex-col gap-3 ">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        {typeof label === "string" && (
                            <span className="text-xs font-bold text-secondary uppercase tracking-widest">
                                {label}
                            </span>
                        )}
                    </div>

                    <div className="flex items-center gap-2">
                        {showtime ? (
                            <span className="text-xs text-secondary">
                                {showtime}
                            </span>
                        ) : (
                            typeof count === "number" && count > 0 && (
                                <span className="bg-primary-50 text-primary-700 rounded-full px-2 py-0.5 text-[10px] font-bold">
                                    {count}
                                </span>
                            )
                        )}
                    </div>
                </div>

                {children}
            </div>
        </>
    );
}