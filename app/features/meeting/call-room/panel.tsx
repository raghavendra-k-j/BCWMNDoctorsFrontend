import { cn } from "@/ui/utils/cn";
import { X } from "lucide-react";
import type { ReactNode } from "react";

export function CallRoomPanel({ children, className }: { children: React.ReactNode, className?: string }) {
    return (
        <div className={cn("flex flex-col h-full overflow-hidden", className)}>
            {children}
        </div>
    );
}

export function CallRoomPanelHeader({ children, className }: { children: React.ReactNode, className?: string }) {
    return (
        <div className={cn(
            "px-4 py-3 flex items-center justify-between shrink-0",
            "border-b border-[var(--call-room-panel-border)]",
            className
        )}>
            {children}
        </div>
    );
}

export function CallRoomPanelHeaderTitle({ children, className }: {
    children: ReactNode,
    className?: string
}) {
    return (
        <h2 className={cn("text-sm font-medium text-[var(--call-room-text-primary)]", className)}>
            {children}
        </h2>
    );
}

export function CallRoomPanelCloseButton({ onClose, className }: { onClose: () => void, className?: string }) {
    return (
        <button
            className={cn(
                "p-1.5 -mr-1 rounded-full",
                "text-[var(--call-room-text-secondary)] hover:text-[var(--call-room-text-primary)]",
                "hover:bg-[var(--call-room-hover)]",
                "transition-colors duration-150 cursor-pointer"
            )}
            onClick={onClose}
            aria-label="Close"
        >
            <X className="size-5" />
        </button>
    );
}

export function CallRoomScrollableContent({ children, className }: { children: React.ReactNode, className?: string }) {
    return (
        <div className={cn(
            "flex-1 overflow-y-auto px-3 py-3",
            "call-room-scrollbar-thin",
            className
        )}>
            {children}
        </div>
    );
}