import { cn } from "@/ui/utils/cn";
import { X } from "lucide-react";
import type { ReactNode } from "react";

export function CallRoomPanel({ children, className }: { children: React.ReactNode, className?: string }) {
    return (
        <div className={cn("bg-(--call-room-panel-bg) flex flex-col h-full shadow-2xl backdrop-blur-2xl overflow-hidden border border-(--call-room-panel-border) rounded-(--call-room-panel-radius)", className)}>
            {children}
        </div>
    );
}

export function CallRoomPanelHeader({ children, className }: { children: React.ReactNode, className?: string }) {
    return (
        <div className={cn(
            "px-4 py-2 flex items-center justify-between shrink-0",
            "border-b border-(--call-room-panel-border)",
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
        <h2 className={cn("text-base font-semibold call-room-text-default", className)}>
            {children}
        </h2>
    );
}

export function CallRoomPanelCloseButton({ onClose, className }: { onClose: () => void, className?: string }) {
    return (
        <button
            className={cn(
                "p-2 rounded-full",
                "bg-(-call-room-action-bg) hover:bg-(-call-room-action-bg-hover)",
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
            "flex-1 overflow-y-auto",
            "call-room-scrollbar-thin",
            className
        )}>
            {children}
        </div>
    );
}