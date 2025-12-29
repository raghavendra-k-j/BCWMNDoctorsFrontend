"use client"

import * as React from "react"
import { NavLink } from "react-router"
import { LayoutGroup } from "framer-motion"
import { cn } from "@/ui/utils/cn"

interface ProfileNavTabsProps {
  className?: string
  children: React.ReactNode
}

function ProfileNavTabs({ className, children }: ProfileNavTabsProps) {
  return (
    <div className={cn("flex flex-col", className)}>
      {children}
    </div>
  )
}

interface ProfileNavTabsListProps {
  className?: string
  children: React.ReactNode
}

function ProfileNavTabsList({ className, children }: ProfileNavTabsListProps) {
  return (
    <LayoutGroup>
      <div
        className={cn(
          "bg-surface flex flex-wrap gap-1 px-6",
          className
        )}
      >
        {children}
      </div>
    </LayoutGroup>
  )
}

interface ProfileNavTabsTriggerProps {
  to: string
  className?: string
  children: React.ReactNode
}

function ProfileNavTabsTrigger({ to, className, children }: ProfileNavTabsTriggerProps) {
  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        cn(
          "border-b-2 border-transparent px-4 py-3 cursor-pointer inline-flex items-center justify-center text-sm font-medium whitespace-nowrap transition-all focus-visible:outline-none disabled:pointer-events-none disabled:opacity-50 text-gray-600 hover:text-gray-900",
          isActive && "border-primary text-primary font-semibold",
          className
        )
      }
    >
      {children}
    </NavLink>
  )
}

export { ProfileNavTabs, ProfileNavTabsList, ProfileNavTabsTrigger }