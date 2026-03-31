import { cn } from "@/ui/utils/cn";

interface WrappedCellProps {
    text: string;
    className?: string;
}

/**
 * A table cell component that wraps its text content to multiple lines
 * if it exceeds the available width. This is useful for long names or descriptions
 * that should not be truncated.
 * 
 * Detection of overflow is not needed as CSS handles the wrapping automatically
 * with `whitespace-normal` and `break-words`.
 */
export function WrappedCell({ text, className }: WrappedCellProps) {
    return (
        <span
            className={cn("block whitespace-normal break-words hyphens-auto leading-tight py-1", className)}
            lang="en"
        >
            {text}
        </span>
    );
}
