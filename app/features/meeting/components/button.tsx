import { cn } from "@/ui/utils/cn"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"
import { Loader } from "lucide-react"
import * as React from "react"


const meetingButtonVariants = cva(
    `inline-flex items-center justify-center gap-2 whitespace-nowrap
  rounded-full text-sm font-medium
  shadow-[var(--button-shadow)]
  transition-all
  hover:cursor-pointer
  disabled:pointer-events-none
  disabled:opacity-50
  [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 shrink-0 [&_svg]:shrink-0
  outline-none focus-visible:border-ring
  focus-visible:ring-ring/50 focus-visible:ring-[var(--button-ring-width)]
  aria-invalid:ring-destructive/20 aria-invalid:border-destructive`,
    {
        variants: {
            variant: {
                "default": "bg-primary text-on-primary hover:bg-primary-700",
                "secondary": "bg-white/10 hover:bg-white/15 text-white border border-white/5",
                "outline": "border border-default bg-surface text-default hover:bg-neutral-50",
                "destructive": "bg-destructive text-white hover:bg-destructive/90",
                "ghost": "bg-(--call-room-panel-btn-bg) text-(--call-room-panel-btn-text) hover:bg-(--call-room-panel-btn-bg-hover) hover:text-(--call-room-panel-btn-text-hover) shadow-none",
                "panel-secondary": "bg-(--call-room-panel-btn-bg) text-(--call-room-panel-btn-text) hover:bg-(--call-room-panel-btn-bg-hover) hover:text-(--call-room-panel-btn-text-hover) shadow-none",
            },
            size: {
                "default": "h-9 px-4 py-2 has-[>svg]:px-3",
                "sm": "h-8 rounded-full gap-1.5 px-3 has-[>svg]:px-2.5",
                "lg": "h-10 rounded-full px-6 has-[>svg]:px-4",
                "xl": "h-12 rounded-full px-8 text-base has-[>svg]:px-6",
                "icon": "size-9",
                "icon-sm": "size-8",
                "icon-lg": "size-10",
            },
        },
        defaultVariants: {
            variant: "default",
            size: "default",
        },
    }
)

function MeetingButton({
    className,
    variant,
    size,
    asChild = false,
    loading = false,
    disabled,
    children,
    ...props
}: React.ComponentProps<"button"> &
    VariantProps<typeof meetingButtonVariants> & {
        asChild?: boolean
        loading?: boolean
    }) {
    const Comp = asChild ? Slot : "button"

    return (
        <Comp
            data-slot="button"
            className={cn(meetingButtonVariants({ variant, size, className }))}
            disabled={loading || disabled}
            {...props}
        >
            {loading && <Loader className="animate-spin size-4" />}
            {children}
        </Comp>
    )
}

export { MeetingButton, meetingButtonVariants }