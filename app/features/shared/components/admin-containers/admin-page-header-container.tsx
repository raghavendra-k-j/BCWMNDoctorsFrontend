import { cn } from "@/ui/utils/cn";
import type { ReactNode } from "react";

export function AdminHeaderContainer({ children, className }: { children: React.ReactNode; className?: string }) {
    return (
        <div className={cn("bg-surface border-b border-default flex justify-between items-center px-6 py-2 min-h-[52px]", className)}>
            {children}
        </div>
    );
}

export function AdminFlexHeaderContainer({ children, className }: { children: React.ReactNode; className?: string }) {
    return (
        <div className={cn("bg-surface border-b border-default flex flex-col", className)}>
            {children}
        </div>
    );
}


export function AdminFlexHeaderTitleContainer({ children, className }: { children: React.ReactNode; className?: string }) {
    return (
        <div className={cn("flex items-center px-6 py-2 min-h-[52px] bg-surface", className)}>
            {children}
        </div>
    );
}


// The Page Header Bar - Container for the page header
export function AdminPageHeaderBar({ children, className }: { children: React.ReactNode; className?: string }) {
    return (
        <div className={cn("bg-surface border-b border-default flex gap-4 justify-between items-center px-6 py-2 min-h-[52px]", className)}>
            {children}
        </div>
    );
}

// The Tabbed Page Header Bar - Container for page header with tabs below
export function AdminTabbedPageHeaderBar({ children, className }: { children: [ReactNode, ReactNode]; className?: string }) {
    const [titleGroup, tabs] = children;
    return (
        <div className={cn("bg-surface border-b border-default flex flex-col", className)}>
            <div className="flex justify-between items-center px-6 py-2 min-h-[52px]">
                {titleGroup}
            </div>
            <div className="px-6">
                {tabs}
            </div>
        </div>
    );
}

// The Page Title Group - A Container for Title or Title Group
export function AdminTitleGroup({ children, className }: { children: ReactNode; className?: string }) {
    return (<div className={cn("flex flex-row items-center", className)}>
        {children}
    </div>);
}


// The Page Actions Group - A Container for Action Buttons
export function AdminActionsGroup({ children, className }: { children: ReactNode; className?: string }) {
    return (<div className={cn("flex flex-row items-center space-x-2 flex-1 justify-end", className)}>
        {children}
    </div>);
}
