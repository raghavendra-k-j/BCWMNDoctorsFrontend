"use client"

import { cn } from "@/ui/utils/cn"
import * as RadioGroupPrimitive from "@radix-ui/react-radio-group"
import { CircleIcon } from "lucide-react"


function RadioGroup({
    className,
    ...props
}: React.ComponentProps<typeof RadioGroupPrimitive.Root>) {
    return (
        <RadioGroupPrimitive.Root
            data-slot="radio-group"
            className={cn("grid gap-3", className)}
            {...props}
        />
    )
}

function RadioGroupItem({
    className,
    ...props
}: React.ComponentProps<typeof RadioGroupPrimitive.Item>) {
    return (
        <RadioGroupPrimitive.Item
            data-slot="radio-group-item"
            className={cn(
                `border border-[var(--input-border-color)]
                text-primary
                cursor-pointer
                disabled:cursor-not-allowed
                disabled:bg-[var(--input-bg-disabled)]
                disabled:opacity-50
                aspect-square size-4 shrink-0 rounded-full
                shadow-[var(--input-shadow)] transition-[color,box-shadow,background-color] outline-none
                data-[state=checked]:ring-[2px]
                focus-visible:ring-[2px]
                focus-visible:data-[state=checked]:ring-[3px]
                aria-invalid:border-destructive aria-invalid:ring-destructive/50`,
                className
            )}

            {...props}
        >
            <RadioGroupPrimitive.Indicator
                data-slot="radio-group-indicator"
                className="relative flex items-center justify-center"
            >
                <CircleIcon className="fill-primary absolute top-1/2 left-1/2 size-2.5 -translate-x-1/2 -translate-y-1/2" />
            </RadioGroupPrimitive.Indicator>
        </RadioGroupPrimitive.Item>
    )
}

export { RadioGroup, RadioGroupItem }
