import * as React from "react"
import * as LabelPrimitive from "@radix-ui/react-label"
import { cn } from "@/ui/utils/cn"

const MeetingLabel = React.forwardRef<
    React.ElementRef<typeof LabelPrimitive.Root>,
    React.ComponentPropsWithoutRef<typeof LabelPrimitive.Root>
>(({ className, ...props }, ref) => (
    <LabelPrimitive.Root
        ref={ref}
        className={cn(
            "text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 text-white",
            className
        )}
        {...props}
    />
))
MeetingLabel.displayName = LabelPrimitive.Root.displayName

export { MeetingLabel }
