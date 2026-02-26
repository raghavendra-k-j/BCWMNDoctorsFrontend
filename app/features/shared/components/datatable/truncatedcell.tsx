// ── Reusable truncated cell ──────────────────────────────────────────────────
interface TruncatedCellProps {
    text: string;
    maxLength?: number;
    onMore: (title: string, content: string) => void;
    modalTitle: string;
}

function TruncatedCell({ text, maxLength = 25, onMore, modalTitle }: TruncatedCellProps) {
    if (!text) return <span>-</span>;
    const trimmed = text.trim();
    if (trimmed.length <= maxLength) {
        return (
            <span className="block whitespace-nowrap overflow-hidden text-ellipsis" title={trimmed}>
                {trimmed}
            </span>
        );
    }
    return (
        <span className="flex items-center gap-1 whitespace-nowrap overflow-hidden">
            <span className="truncate">{trimmed.substring(0, maxLength)}</span>
            <button
                className="shrink-0 text-blue-500 hover:underline text-xs"
                onClick={() => onMore(modalTitle, trimmed)}
            >
                ...more
            </button>
        </span>
    );
}
export default TruncatedCell;
// ────────────────────────────────────────────────────────────────────────────