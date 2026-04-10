import { cn } from "@/ui/utils/cn";
import { TooltipView } from "@/ui/components/tooltip/tooltip";
import { useRef, useState } from "react";

interface OverflowTextProps {
    text: string;
    className?: string;
    maxWidth?: string;
    tooltipClassName?: string;
}

/**
 * A reusable component that truncates text and shows a tooltip
 * when the text overflows its container.
 *
 * Uses DOM-based detection (scrollWidth > clientWidth) to determine
 * if text is overflowing, making it work reliably regardless of
 * font size or container width.
 */
export function OverflowText({
    text,
    className,
    maxWidth,
    tooltipClassName,
}: OverflowTextProps) {
    const spanRef = useRef<HTMLSpanElement>(null);
    const [isOverflowing, setIsOverflowing] = useState(false);

    const handleMouseEnter = () => {
        const el = spanRef.current;
        if (el) {
            setIsOverflowing(el.scrollWidth > el.clientWidth);
        }
    };

    const style = maxWidth ? { maxWidth } : undefined;

    const inner = (
        <span
            ref={spanRef}
            onMouseEnter={handleMouseEnter}
            style={style}
            className={cn(
                "inline-block truncate align-bottom",
                isOverflowing && "cursor-pointer",
                className
            )}
        >
            {text}
        </span>
    );

    if (isOverflowing) {
        return (
            <TooltipView
                trigger={inner}
                content={text}
                contentProps={{
                    variant: "light",
                    className: cn("max-w-xs break-words", tooltipClassName),
                }}
            />
        );
    }

    return inner;
}
