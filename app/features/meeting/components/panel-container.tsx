import { cn } from "@/ui/utils/cn";
import { X } from "lucide-react";
import React from "react";

export function PanelContainer({ children, className }: { children: React.ReactNode; className?: string }) {
    return (
        <div className={cn("meeting-panel flex flex-col h-full w-full rounded-lg", className)}>
            {children}
        </div>
    );
}

export function PanelHeader({ children, className }: { children: React.ReactNode; className?: string }) {
    return (
        <div className={cn("flex items-center justify-between px-4 py-2 border-b border-(--meeting-panel-divider)", className)}>
            {children}
        </div>
    );
}

export function PanelTitle({ children, className }: { children: React.ReactNode; className?: string }) {
    return (
        <h2 className={cn("text-lg font-semibold text-white", className)}>
            {children}
        </h2>
    );
}

export function PanelCloseButton({ onClick, className }: { onClick: () => void; className?: string }) {
    return (
        <button
            onClick={onClick}
            className={cn("p-2 rounded-full hover:bg-white/10 text-white/70 hover:text-white transition-colors cursor-pointer", className)}
        >
            <X className="size-5" />
        </button>
    );
}

export function PanelContent({ children, className }: { children: React.ReactNode; className?: string }) {
    return (
        <div className={cn("flex-1 p-4 overflow-y-auto", className)}>
            {children}
        </div>
    );
}
