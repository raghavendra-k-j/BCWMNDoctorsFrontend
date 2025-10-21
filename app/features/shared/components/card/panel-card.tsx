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

PanelCard.displayName = "PanelCard"

export { PanelCard }