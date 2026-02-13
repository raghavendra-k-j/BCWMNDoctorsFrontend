import type { ReactNode } from "react";

//#region MhTable
export function MhTable({ children }: { children: ReactNode }) {
    return (
        <div className="overflow-x-auto">
            <table className="min-w-full border-collapse border border-default bg-surface">
                {children}
            </table>
        </div>
    );
}

export function MhThead({ children }: { children: ReactNode }) {
    return (
        <thead>
            {children}
        </thead>
    );
}

export function MhTbody({ children }: { children: ReactNode }) {
    return (
        <tbody>
            {children}
        </tbody>
    );
}
//#endregion

//#region MhTh
export function MhTh({ children }: { children: ReactNode }) {
    return (
        <th className="border-b border-default text-left text-sm font-semibold text-default px-3 py-3">
            {children}
        </th>
    );
}
//#endregion

//#region MhTr
export function MhTr({ children, className = "border-b border-default hover:bg-neutral-50", key }: { children: ReactNode; className?: string; key?: string | number }) {
    return (
        <tr key={key} className={className}>
            {children}
        </tr>
    );
}
//#endregion

//#region MhTd
export function MhTd({ children, className, onClick }: { children: ReactNode; className?: string; onClick?: () => void }) {
    return (
        <td className={`border-b border-default text-xs text-default px-2 py-2${className ? ` ${className}` : ""}`} onClick={onClick}>
            {children}
        </td>
    );
}
//#endregion
