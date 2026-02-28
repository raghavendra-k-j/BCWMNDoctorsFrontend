import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/ui/utils/cn"

const filterBadgeVariants = cva(
    "inline-flex items-center justify-center border text-xs font-medium w-fit whitespace-nowrap shrink-0 transition-all duration-200",
    {
        variants: {
            variant: {
                primary:
                    "bg-[#eff6ff] text-[#1d4ed8] border-[#bfdbfe] hover:bg-[#dbeafe]",
                success:
                    "bg-[#dcfce7] text-[#15803d] border-[#bbf7d0] hover:bg-[#bbf7d0]",
                error:
                    "bg-[#fee2e2] text-[#b91c1c] border-[#fecaca] hover:bg-[#fecaca]",
                warning:
                    "bg-[#fef9c3] text-[#854d0e] border-[#fde68a] hover:bg-[#fde68a]",
                info:
                    "bg-[#e0f2fe] text-[#0369a1] border-[#bae6fd] hover:bg-[#bae6fd]",
                neutral:
                    "bg-[#f1f5f9] text-[#475569] border-[#e2e8f0] hover:bg-[#e2e8f0]",
                outline:
                    "bg-transparent text-neutral-700 border-neutral-300 hover:bg-neutral-100",
            },
            size: {
                sm: "text-[10px] px-2 py-[2px]",
                md: "text-xs px-3 py-1",
            },
            rounded: {
                true: "rounded-full",
                false: "rounded-md",
            },
            active: {
                true: "ring-2 ring-primary/40",
                false: "",
            },
        },
        defaultVariants: {
            variant: "neutral",
            size: "md",
            rounded: true,
            active: false,
        },
    }
)

interface FilterBadgeProps
    extends React.ComponentProps<"span">,
    VariantProps<typeof filterBadgeVariants> {
    asChild?: boolean
}

function FilterBadge({
    className,
    variant,
    size,
    rounded,
    active,
    asChild = false,
    ...props
}: FilterBadgeProps) {
    const Comp = asChild ? Slot : "span"

    return (
        <Comp
            data-slot="filter-badge"
            className={cn(
                filterBadgeVariants({ variant, size, rounded, active }),
                className
            )}
            {...props}
        />
    )
}

export { FilterBadge, filterBadgeVariants }