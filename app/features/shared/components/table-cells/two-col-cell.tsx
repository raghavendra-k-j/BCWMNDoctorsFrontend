import { cn } from "@/ui/utils/cn";
import { Slot } from "@radix-ui/react-slot";
import type { ReactNode } from "react";

interface TwoColCellProps {
    primaryText: string;
    className?: string;
    asChild?: boolean;
    secondaryText?: ReactNode;
}

export function TwoColCell({
    primaryText,
    className,
    asChild,
    secondaryText,
    ...props
}: TwoColCellProps) {
    const Comp = asChild ? Slot : "div";

    return (
        <Comp
            className={cn("flex flex-row gap-2 items-center", className)}
            {...props}
        >
            <div className="flex flex-col">
                <span className="font-medium">{primaryText}</span>
                {secondaryText && (
                    <span className="text-sm text-secondary">{secondaryText}</span>
                )}
            </div>
        </Comp>
    );
}