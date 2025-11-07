"use client"

import * as React from "react"
import { NavLink } from "react-router"
import { LayoutGroup } from "framer-motion"
import { cn } from "@/ui/utils/cn"

interface AdminNavTabsProps {
  className?: string
  children: React.ReactNode
}

function AdminNavTabs({ className, children }: AdminNavTabsProps) {
  return (
    <div className={cn("flex flex-col gap-2", className)}>
      {children}
    </div>
  )
}

interface AdminNavTabsListProps {
  className?: string
  children: React.ReactNode
}

function AdminNavTabsList({ className, children }: AdminNavTabsListProps) {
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

interface AdminNavTabsTriggerProps {
  to: string
  className?: string
  children: React.ReactNode
}

function AdminNavTabsTrigger({ to, className, children }: AdminNavTabsTriggerProps) {
  return (
<>
    <NavLink
      to={to}
      className={({ isActive }) =>
        cn(
          "border-b-2 border-transparent data-[state=active]:border-b-2 data-[state=active]:border-primary data-[state=active]:text-primary data-[state=active]:bg-transparent rounded-none px-2 py-1.5 cursor-pointer inline-flex items-center justify-center gap-2 text-sm font-medium whitespace-nowrap transition-all focus-visible:border-primary focus-visible:ring-[3px] focus-visible:ring-primary/20 focus-visible:outline-none disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
          isActive && "border-b-2 border-primary text-primary bg-transparent",
          className
        )
      }
    >
      {children}
    </NavLink>
    </>
  )
}

export { AdminNavTabs, AdminNavTabsList, AdminNavTabsTrigger }