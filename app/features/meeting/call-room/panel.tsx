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
            "px-5 py-4 flex items-center justify-between shrink-0",
            "border-b border-white/10",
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
        <h2 className={cn("text-base font-semibold text-white", className)}>
            {children}
        </h2>
    );
}

export function CallRoomPanelCloseButton({ onClose, className }: { onClose: () => void, className?: string }) {
    return (
        <button
            className={cn(
                "p-2 rounded-full",
                "text-white/60 hover:text-white",
                "hover:bg-white/10",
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
            "flex-1 overflow-y-auto p-4",
            "call-room-scrollbar-thin",
            className
        )}>
            {children}
        </div>
    );
}