import { cn } from "@/ui/utils/cn"
import { Slot } from "@radix-ui/react-slot"
import * as React from "react"

interface PanelCardProps extends React.ComponentProps<"div"> {
    asChild?: boolean
}

const DetailPanelCard = React.forwardRef<HTMLDivElement, PanelCardProps>(
    ({ className, asChild = false, ...props }, ref) => {
        const Comp = asChild ? Slot : "div"
        return (
            <Comp
                ref={ref}
                className={cn(
                    "bg-surface rounded shadow-sm border border-default",
                    className
                )}
                {...props}
            />
        )
    }
)

DetailPanelCard.displayName = "DetailPanelCard"

const DetailPanelHeader = React.forwardRef<HTMLDivElement, PanelCardProps>(
    ({ className, asChild = false, ...props }, ref) => {
        const Comp = asChild ? Slot : "div"
        return (
            <Comp
                ref={ref}
                className={cn(
                    "flex flex-col rounded-t border-b border-default px-2 py-2 sm:px-4 sm:py-3 bg-primary-50/20",
                    className
                )}
                {...props}
            />
        )
    }
)

DetailPanelHeader.displayName = "DetailPanelHeader"

const DetailPanelTitle = React.forwardRef<HTMLHeadingElement, PanelCardProps>(
    ({ className, asChild = false, ...props }, ref) => {
        const Comp = asChild ? Slot : "h3"
        return (
            <Comp
                ref={ref}
                className={cn(
                    "text-base-p font-semibold leading-none tracking-tight text-strong text-primary-700",
                    className
                )}
                {...props}
            />
        )
    }
)

DetailPanelTitle.displayName = "DetailPanelTitle"

const DetailPanelDescription = React.forwardRef<HTMLParagraphElement, PanelCardProps>(
    ({ className, asChild = false, ...props }, ref) => {
        const Comp = asChild ? Slot : "p"
        return (
            <Comp
                ref={ref}
                className={cn(
                    "text-sm text-secondary",
                    className
                )}
                {...props}
            />
        )
    }
)

DetailPanelDescription.displayName = "DetailPanelDescription"

const DetailPanelContent = React.forwardRef<HTMLDivElement, PanelCardProps>(
    ({ className, asChild = false, ...props }, ref) => {
        const Comp = asChild ? Slot : "div"
        return (
            <Comp
                ref={ref}
                className={cn(
                    "",
                    className
                )}
                {...props}
            />
        )
    }
)

DetailPanelContent.displayName = "DetailPanelContent"


function DetailPanelItem({
    className,
    label,
    labelClassName,
    value,
    valueClassName,
}: {
    className?: string;
    label: React.ReactNode;
    labelClassName?: string;
    value: React.ReactNode;
    valueClassName?: string;
}) {
    return (
        <div className={cn("min-w-0", className)}>
            <div
                className={cn(
                    "text-(length:--detail-panel-label-font-size) [text-transform:var(--detail-panel-label-text-transform)] font-medium text-secondary",
                    labelClassName
                )}
            >
                {label}
            </div>
            <div
                className={cn(
                    "min-w-0 text-(length:--detail-panel-value-font-size) font-medium text-default wrap-break-word",
                    valueClassName
                )}
            >
                {value == null || value === "" ? "-" : value}
            </div>
        </div>
    );
}
DetailPanelItem.displayName = "DetailPanelItem"


function DetailPanelSeparator({ className }: { className?: string }) {
    return (
        <div className={cn("h-px bg-border-default", className)} />
    );
}


export {
    DetailPanelCard, DetailPanelContent, DetailPanelDescription, DetailPanelHeader, DetailPanelItem,
    DetailPanelSeparator, DetailPanelTitle
}
