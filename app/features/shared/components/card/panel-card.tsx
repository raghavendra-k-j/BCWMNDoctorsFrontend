import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cn } from "@/ui/utils/cn"

interface PanelCardProps extends React.ComponentProps<"div"> {
    asChild?: boolean
}

const PanelCard = React.forwardRef<HTMLDivElement, PanelCardProps>(
    ({ className, asChild = false, ...props }, ref) => {
        const Comp = asChild ? Slot : "div"
        return (
            <Comp
                ref={ref}
                className={cn(
                    "bg-surface rounded shadow-sm",
                    className
                )}
                {...props}
            />
        )
    }
)

const PanelHeader = React.forwardRef<HTMLDivElement, PanelCardProps>(
    ({ className, asChild = false, ...props }, ref) => {
        const Comp = asChild ? Slot : "div"
        return (
            <Comp
                ref={ref}
                className={cn(
                    "flex flex-col gap-1",
                    className
                )}
                {...props}
            />
        )
    }
)

PanelHeader.displayName = "PanelHeader"

const PanelTitle = React.forwardRef<HTMLHeadingElement, PanelCardProps>(
    ({ className, asChild = false, ...props }, ref) => {
        const Comp = asChild ? Slot : "h3"
        return (
            <Comp
                ref={ref}
                className={cn(
                    "text-lg font-semibold leading-none tracking-tight text-default",
                    className
                )}
                {...props}
            />
        )
    }
)

PanelTitle.displayName = "PanelTitle"

const PanelDescription = React.forwardRef<HTMLParagraphElement, PanelCardProps>(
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

PanelDescription.displayName = "PanelDescription"

export { PanelCard, PanelHeader, PanelTitle, PanelDescription }