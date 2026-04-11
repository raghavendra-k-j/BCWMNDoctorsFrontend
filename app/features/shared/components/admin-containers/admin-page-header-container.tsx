import { cn } from "@/ui/utils/cn";
import type { ReactNode } from "react";

/** Flexible container for page headers with standard background, border, and height.
 * Use this as the main wrapper for headers in admin pages.
 * Code Review: COMPLETED
 */
export function AdminHeaderContainer({ children, className }: { children: React.ReactNode; className?: string }) {
    return (
        <div className={cn("bg-surface border-b border-default flex justify-between items-center px-6 py-2 min-h-[52px]", className)}>
            {children}
        </div>
    );
}

/** Flex column container for complex headers that need stacking (e.g., title + tabs).
 * Useful when the header requires multiple rows or sections.
 * Code Review: COMPLETED
 */
export function AdminFlexHeaderContainer({ children, className }: { children: React.ReactNode; className?: string }) {
    return (
        <div className={cn("bg-surface border-b border-default flex flex-col", className)}>
            {children}
        </div>
    );
}


/** Container for the title section within a AdminFlexHeaderContainer.
 * Ensures proper padding and alignment for titles within a flex header.
 * Code Review: COMPLETED
 */
export function AdminFlexHeaderTitleContainer({ children, className }: { children: React.ReactNode; className?: string }) {
    return (
        <div className={cn("flex items-center px-6 py-2 min-h-[52px] bg-surface", className)}>
            {children}
        </div>
    );
}


/** Standard header bar with space-between layout for title and actions.
 * Simplest choice for pages with just a title on left and actions on right.
 * Code Review: COMPLETED
 */
export function AdminPageHeaderBar({ children, className }: { children: React.ReactNode; className?: string }) {
    return (
        <div className={cn("bg-surface border-b border-default flex gap-4 justify-between items-center px-6 py-2 min-h-[52px]", className)}>
            {children}
        </div>
    );
}

/** Header bar that accepts a title group and a tabs component for navigation.
 * Expects exactly two children: the title group and the tabs component.
 * Code Review: COMPLETED
 */
export function AdminTabbedPageHeaderBar({ children, className }: { children: [ReactNode, ReactNode]; className?: string }) {
    const [titleGroup, tabs] = children;
    return (
        <div className={cn("bg-surface border-b border-default flex flex-col", className)}>
            <div className="flex items-center gap-4 px-6 py-2 min-h-[52px]">
                <div className="flex min-w-0 flex-1 items-center justify-between gap-4">
                    {titleGroup}
                </div>
            </div>
            <div className="px-6">
                {tabs}
            </div>
        </div>
    );
}

/** Wrapper for breadcrumbs or page titles, aligned to the left.
 * Use this to group `AdminPageCrumb` items together.
 * Code Review: COMPLETED
 */
export function AdminTitleGroup({ children, className }: { children: ReactNode; className?: string }) {
    return (<div className={cn("flex min-w-0 flex-1 flex-row items-center", className)}>
        {children}
    </div>);
}


/** Wrapper for action buttons, aligned to the right.
 * Groups action buttons/popovers and pushes them to the far right.
 * Code Review: COMPLETED
 */
export function AdminActionsGroup({ children, className }: { children: ReactNode; className?: string }) {
    return (<div className={cn("flex shrink-0 flex-row items-center justify-end space-x-2", className)}>
        {children}
    </div>);
}
