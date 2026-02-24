import { cn } from "@/ui/utils/cn";
import { TooltipView } from "@/ui/components/tooltip/tooltip";
import { useRef, useState } from "react";

interface OverflowCellProps {
    text: string;
    className?: string;
}

/**
 * A table cell component that truncates its text content and dynamically
 * detects whether the browser has actually clipped the text.
 *
 * Detection is purely DOM-based: if `scrollWidth > clientWidth` on mouse
 * enter, the text is overflowing and a tooltip with the full value is shown.
 * No character-count thresholds — works reliably for any text, font, or
 * column width.
 */
export function OverflowCell({ text, className }: OverflowCellProps) {
    const spanRef = useRef<HTMLSpanElement>(null);
    const [isOverflowing, setIsOverflowing] = useState(false);

    const handleMouseEnter = () => {
        const el = spanRef.current;
        if (el) {
            setIsOverflowing(el.scrollWidth > el.clientWidth);
        }
    };

    const inner = (
        <span
            ref={spanRef}
            onMouseEnter={handleMouseEnter}
            className={cn("block truncate", isOverflowing && "cursor-pointer", className)}
        >
            {text}
        </span>
    );

    if (isOverflowing) {
        return (
            <TooltipView
                trigger={inner}
                content={text}
                contentProps={{ variant: "light", className: "max-w-xs" }}
            />
        );
    }

    return inner;
}
