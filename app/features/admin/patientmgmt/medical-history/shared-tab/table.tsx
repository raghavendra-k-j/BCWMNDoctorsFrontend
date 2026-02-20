import { cn } from "@/ui/utils/cn";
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
        <thead className="sticky top-0 z-10 shadow-sm">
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
export function MhTh({ children, className, style }: { children: ReactNode, className?: string, style?: React.CSSProperties }) {
    return (
        <th className={cn("border-b border-default text-left text-sm font-semibold text-default px-3 py-2 bg-gray-100", className)} style={style}>
            {children}
        </th>
    );
}
//#endregion

//#region MhTr
export function MhTr({ children, className }: { children: ReactNode; className?: string }) {
    return (
        <tr className={cn("border-b border-default", className)}>
            {children}
        </tr>
    );
}
//#endregion

//#region MhTd
export function MhTd({ children, className, onClick, style }: { children: ReactNode; className?: string; onClick?: () => void; style?: React.CSSProperties }) {
    return (
        <td className={cn("border-b border-default text-xs text-default px-2 py-2", className)} onClick={onClick} style={style}>
            {children}
        </td>
    );
}
//#endregion
