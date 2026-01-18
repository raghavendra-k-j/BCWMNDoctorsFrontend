import { useState } from "react";
import { cn } from "@/ui/utils/cn";

interface LongTextProps {
    /** The text content to display */
    text: any;
    /** Maximum characters to show before truncating. Defaults to 80. */
    maxChars?: number;
    /** Optional CSS class name for the container */
    className?: string;
    /** Optional font size override. Defaults to text-[13px] */
    fontSize?: string;
}

/**
 * A reusable component for displaying text with click-to-expand logic.
 * Truncates text with an ellipsis and provides (more)/(less) toggles.
 */
export function LongText({
    text,
    maxChars = 80,
    className,
    fontSize = "text-[13px]"
}: LongTextProps) {
    const [isExpanded, setIsExpanded] = useState(false);

    // Normalize text value safely
    const stringValue = (text === null || text === undefined) ? "" : String(text).trim();

    if (!stringValue || stringValue === "-") {
        return <span className="text-gray-400">-</span>;
    }

    const shouldTruncate = stringValue.length > maxChars;
    const displayText = isExpanded ? stringValue : (shouldTruncate ? stringValue.slice(0, maxChars) + "..." : stringValue);

    return (
        <div
            className={cn(
                "flex flex-col transition-all duration-200",
                shouldTruncate && "cursor-pointer select-none",
                className
            )}
            onClick={() => shouldTruncate && setIsExpanded(!isExpanded)}
            title={shouldTruncate ? (isExpanded ? "Click to collapse" : "Click to show full text") : undefined}
        >
            <p className={cn("whitespace-pre-wrap leading-relaxed relative", fontSize)}>
                {displayText}
                {shouldTruncate && (
                    <span className="text-[10px] text-blue-500 font-bold ml-1 whitespace-nowrap inline-block align-baseline">
                        {isExpanded ? "(less)" : "(more)"}
                    </span>
                )}
            </p>
        </div>
    );
}

LongText.displayName = "LongText";
