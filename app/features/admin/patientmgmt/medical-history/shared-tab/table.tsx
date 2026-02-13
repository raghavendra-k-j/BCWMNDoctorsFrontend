import type { ReactNode } from "react";

//#region MhTable
export function MhTable({ children }: { children: ReactNode }) {
    return (
        <div className="overflow-x-auto">
            <table className="min-w-full border-collapse">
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
        <th className="border px-4 py-2 text-left">
            {children}
        </th>
    );
}
//#endregion

//#region MhTr
export function MhTr({ children, className = "border-b", key }: { children: ReactNode; className?: string; key?: string | number }) {
    return (
        <tr key={key} className={className}>
            {children}
        </tr>
    );
}
//#endregion

//#region MhTd
export function MhTd({ children }: { children: ReactNode }) {
    return (
        <td className="border px-4 py-2">
            {children}
        </td>
    );
}
//#endregion
