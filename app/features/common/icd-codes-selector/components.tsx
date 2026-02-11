/**
 * ICD Code Selector - Shared Components
 */
import { Skeleton } from "@/ui/components/skeleton/skeleton";

export function HighlightedText({ text, highlight }: { text: string; highlight: string }) {
    if (!highlight || highlight.trim() === "") {
        return <>{text}</>;
    }

    const escapedHighlight = highlight.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`(${escapedHighlight})`, 'gi');
    const parts = text.split(regex);

    return (
        <>
            {parts.map((part, index) => {
                const isMatch = part.toLowerCase() === highlight.toLowerCase();
                return isMatch ? (
                    <mark key={index} className="bg-yellow-200 text-inherit rounded-sm px-0.5">
                        {part}
                    </mark>
                ) : (
                    <span key={index}>{part}</span>
                );
            })}
        </>
    );
}

export function IcdCodeBadge({ code, searchQuery }: { code: string; searchQuery: string }) {
    return (
        <span className="inline-flex items-center rounded text-xs px-1.5 py-0.5 bg-primary-50/80 text-primary-600 font-normal tracking-wide">
            <HighlightedText text={code} highlight={searchQuery} />
        </span>
    );
}

export function ShimmerLoadingState() {
    const rows = Array.from({ length: 6 }, (_, i) => i);

    return (
        <div className="flex-1 overflow-hidden">
            <table className="w-full text-left border-collapse">
                <tbody>
                    {rows.map((index) => (
                        <ShimmerRow key={index} index={index} />
                    ))}
                </tbody>
            </table>
        </div>
    );
}

function ShimmerRow({ index }: { index: number }) {
    const isEven = index % 2 === 0;
    const baseRowClasses = isEven ? "bg-surface" : "bg-neutral-50/50";

    const titleWidths = ["65%", "75%", "55%", "70%", "60%", "80%"];
    const codeWidths = ["w-14", "w-16", "w-12", "w-14", "w-16", "w-14"];

    return (
        <tr className={`${baseRowClasses} border-l-2 border-l-transparent`}>
            <td className="align-middle px-4 py-2.5">
                <Skeleton
                    className="h-4 rounded"
                    style={{ width: titleWidths[index % titleWidths.length] }}
                />
            </td>
            <td className="w-px bg-neutral-200/60" aria-hidden="true" />
            <td className="w-[1%] whitespace-nowrap align-middle text-right pe-4 ps-3">
                <Skeleton className={`h-5 ${codeWidths[index % codeWidths.length]} rounded`} />
            </td>
        </tr>
    );
}
