"use client"

import * as React from "react"
import * as TooltipPrimitive from "@radix-ui/react-tooltip"

import { cn } from "@/ui/utils/cn"
import { usePortalContainer } from "@/ui/components/portal-provider"

function TooltipProvider({
    delayDuration = 0,
    ...props
}: React.ComponentProps<typeof TooltipPrimitive.Provider>) {
    return (
        <TooltipPrimitive.Provider
            data-slot="tooltip-provider"
            delayDuration={delayDuration}
            {...props}
        />
    )
}

function Tooltip({
    ...props
}: React.ComponentProps<typeof TooltipPrimitive.Root>) {
    return (
        <TooltipProvider>
            <TooltipPrimitive.Root data-slot="tooltip" {...props} />
        </TooltipProvider>
    )
}

function TooltipTrigger({
    ...props
}: React.ComponentProps<typeof TooltipPrimitive.Trigger>) {
    return <TooltipPrimitive.Trigger data-slot="tooltip-trigger" {...props} />
}

function TooltipContent({
    className,
    sideOffset = 0,
    collisionPadding = 20,
    children,
    variant = "dark",
    ...props
}: React.ComponentProps<typeof TooltipPrimitive.Content> & {
    variant?: "default" | "light" | "dark"
    collisionPadding?: number
}) {
    const container = usePortalContainer()

    const variantStyles = {
        default: "bg-popover text-popover-foreground border border-border shadow-lg",
        light: "bg-white text-gray-900 border border-gray-200 shadow-xl",
        dark: "bg-gray-900 text-white border border-gray-700 shadow-xl",
    }

    const arrowStyles = {
        default: "bg-popover fill-popover border border-border",
        light: "bg-white fill-white border border-gray-200",
        dark: "bg-gray-900 fill-gray-900 border border-gray-700",
    }

    return (
        <TooltipPrimitive.Portal container={container}>
            <TooltipPrimitive.Content
                data-slot="tooltip-content"
                sideOffset={sideOffset}
                collisionPadding={collisionPadding}
                className={cn(
                    "z-50 w-fit origin-(--radix-tooltip-content-transform-origin) rounded-md px-3 py-1.5 text-xs text-balance",
                    "animate-in fade-in-0 zoom-in-95",
                    "data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95",
                    "data-[side=bottom]:slide-in-from-top-2",
                    "data-[side=left]:slide-in-from-right-2",
                    "data-[side=right]:slide-in-from-left-2",
                    "data-[side=top]:slide-in-from-bottom-2",
                    variantStyles[variant],
                    className
                )}
                {...props}
            >
                {children}
                <TooltipPrimitive.Arrow
                    className={cn(
                        "z-50 size-2.5 translate-y-[calc(-50%-2px)] rotate-45 rounded-xs",
                        arrowStyles[variant]
                    )}
                />
            </TooltipPrimitive.Content>
        </TooltipPrimitive.Portal>
    )
}

export { Tooltip, TooltipTrigger, TooltipContent, TooltipProvider }

interface TooltipViewProps
    extends Omit<React.ComponentProps<typeof TooltipPrimitive.Root>, "children"> {
    trigger: React.ReactNode
    content: React.ReactNode
    contentProps?: Omit<React.ComponentProps<typeof TooltipPrimitive.Content>, "children"> & {
        variant?: "default" | "light" | "dark"
        collisionPadding?: number
    }
}

function TooltipView({
    trigger,
    content,
    contentProps,
    ...props
}: TooltipViewProps) {
    return (
        <Tooltip {...props}>
            <TooltipTrigger asChild>{trigger}</TooltipTrigger>
            <TooltipContent {...contentProps}>{content}</TooltipContent>
        </Tooltip>
    )
}

export { TooltipView }