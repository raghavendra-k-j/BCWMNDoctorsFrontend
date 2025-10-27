"use client"

import * as React from "react"
import { LayoutGroup } from "framer-motion"
import { cn } from "@/ui/utils/cn"

interface AdminButtonTabsProps {
  className?: string
  children: React.ReactNode
}

function AdminButtonTabs({ className, children }: AdminButtonTabsProps) {
  return (
    <div className={cn("flex flex-col gap-2", className)}>
      {children}
    </div>
  )
}

interface AdminButtonTabsListProps {
  className?: string
  children: React.ReactNode
}

function AdminButtonTabsList({ className, children }: AdminButtonTabsListProps) {
  return (
    <LayoutGroup>
      <div
        className={cn(
          "bg-transparent border-b border-gray-200 rounded-none h-auto p-0 space-x-1",
          className
        )}
      >
        {children}
      </div>
    </LayoutGroup>
  )
}

interface AdminButtonTabsTriggerProps {
  isActive?: boolean
  onClick?: () => void
  className?: string
  children: React.ReactNode
}

function AdminButtonTabsTrigger({ isActive, onClick, className, children }: AdminButtonTabsTriggerProps) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "border-b-2 border-transparent data-[state=active]:border-b-2 data-[state=active]:border-primary data-[state=active]:text-primary data-[state=active]:bg-transparent rounded-none px-2 py-1.5 cursor-pointer inline-flex items-center justify-center gap-2 text-sm font-medium whitespace-nowrap transition-all focus-visible:border-primary focus-visible:ring-[3px] focus-visible:ring-primary/20 focus-visible:outline-none disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
        isActive && "border-b-2 border-primary text-primary bg-transparent",
        className
      )}
    >
      {children}
    </button>
  )
}

export { AdminButtonTabs, AdminButtonTabsList, AdminButtonTabsTrigger }