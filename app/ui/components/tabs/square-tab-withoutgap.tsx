"use client"

import * as React from "react"
import * as TabsPrimitive from "@radix-ui/react-tabs"
import { LayoutGroup } from "framer-motion"

import { cn } from "@/ui/utils/cn"

function SquareTab({
    className,
    ...props
}: React.ComponentProps<typeof TabsPrimitive.Root>) {
    return (
        <TabsPrimitive.Root
            data-slot="tabs"
            className={cn("flex flex-col ", className)}
            {...props}
        />
    )
}

function SquareTabList({
    className,
    ...props
}: React.ComponentProps<typeof TabsPrimitive.List>) {
    return (
        <LayoutGroup>
            <TabsPrimitive.List
                data-slot="tabs-list"
                className={cn(
                    "bg-transparent border-b border-gray-200 rounded-none h-auto p-0",
                    className
                )}
                {...props}
            />
        </LayoutGroup>
    )
}

function SquareTabTrigger({
    className,
    ...props
}: React.ComponentProps<typeof TabsPrimitive.Trigger>) {
    return (
        <TabsPrimitive.Trigger
            data-slot="tabs-trigger"
            className={cn(
                "border-b-2 border-transparent data-[state=active]:border-b-2 data-[state=active]:border-primary data-[state=active]:text-primary data-[state=active]:bg-transparent rounded-none px-4 py-2 cursor-pointer inline-flex items-center justify-center gap-2 text-sm font-medium whitespace-nowrap transition-all focus-visible:border-primary focus-visible:ring-[3px] focus-visible:ring-primary/20 focus-visible:outline-none disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
                className
            )}
            {...props}
        />
    )
}

function SquareTabContent({
    className,
    ...props
}: React.ComponentProps<typeof TabsPrimitive.Content>) {
    return (
        <TabsPrimitive.Content
            data-slot="tabs-content"
            className={cn("flex-1 outline-none", className)}
            {...props}
        />
    )
}

export { SquareTab, SquareTabList, SquareTabTrigger, SquareTabContent }