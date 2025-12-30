"use client"

import { cn } from "@/ui/utils/cn"
import * as PopoverPrimitive from "@radix-ui/react-popover"
import type { ComponentPropsWithoutRef, ComponentRef } from "react"
import React from "react"

const Popover = PopoverPrimitive.Root

const PopoverTrigger = PopoverPrimitive.Trigger

import { usePortalContainer } from "@/ui/components/portal-provider"

const PopoverContent = React.forwardRef<
  ComponentRef<typeof PopoverPrimitive.Content>,
  ComponentPropsWithoutRef<typeof PopoverPrimitive.Content> & { showArrow?: boolean }
>(({ className, align = "center", sideOffset = 4, showArrow = false, ...props }, ref) => {
  const container = usePortalContainer()
  return (
    <PopoverPrimitive.Portal container={container}>
      <PopoverPrimitive.Content
        ref={ref}
        align={align}
        sideOffset={sideOffset}
        className={cn(
          "z-110 min-w-[200px] origin-(--radix-popover-content-transform-origin) overflow-hidden rounded-(--popover-border-radius) bg-surface p-1 text-default shadow-xl outline-none data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2",
          className
        )}
        style={{
          border: '1px solid var(--popover-border-color)',
          touchAction: 'auto',
          ...props.style
        }}
        onTouchStart={(e) => e.stopPropagation()}
        onTouchMove={(e) => e.stopPropagation()}
        onWheel={(e) => e.stopPropagation()}
        {...props}
      >
        {showArrow && (
          <PopoverPrimitive.Arrow className="fill-surface" style={{ filter: 'drop-shadow(0 -1px 0 var(--popover-border-color))' }} />
        )}
        {props.children}
      </PopoverPrimitive.Content>
    </PopoverPrimitive.Portal>
  )
})
PopoverContent.displayName = PopoverPrimitive.Content.displayName

const PopoverAnchor = PopoverPrimitive.Anchor

export { Popover, PopoverAnchor, PopoverContent, PopoverTrigger }
