import { meetingNamespace } from "@/i18n/namespaces";
import { TooltipView } from "@/ui/components/tooltip";
import { cn } from "@/ui/utils/cn";
import { X } from "lucide-react";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";

export function CallRoomPanel({ children, className }: { children: React.ReactNode, className?: string }) {
    return (
        <div className={cn("bg-(--meeting-panel-bg) flex flex-col h-full shadow-2xl backdrop-blur-2xl overflow-hidden border border-(--meeting-panel-border-strong) rounded-(--meeting-panel-radius)", className)}>
            {children}
        </div>
    );
}

export function CallRoomPanelHeader({ children, className }: { children: React.ReactNode, className?: string }) {
    return (
        <div className={cn(
            "px-4 py-3 flex items-center justify-between shrink-0",
            "border-b border-(--meeting-panel-border-default)",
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
        <h2 className={cn("text-base font-semibold text-(--meeting-panel-text-strong)", className)}>
            {children}
        </h2>
    );
}

export function CallRoomPanelCloseButton({ onClose, className, label }: { onClose: () => void, className?: string, label?: string }) {
    const { t } = useTranslation([meetingNamespace]);
    const closeLabel = label ?? t("window.close");

    return (
        <TooltipView
            trigger={
                <button
                    className={cn(
                        "p-1.5 rounded-full text-(--meeting-panel-text-secondary)",
                        "hover:bg-(--meeting-panel-hover) hover:text-(--meeting-panel-text-default)",
                        "transition-colors duration-150 cursor-pointer",
                        className
                    )}
                    onClick={onClose}
                    aria-label={closeLabel}
                >
                    <X className="size-5" />
                </button>
            }
            content={closeLabel}
            contentProps={{ side: "bottom", sideOffset: 8 }}
        />
    );
}

export function CallRoomPanelBody({ children, className, ref }: { children: React.ReactNode, className?: string, ref?: React.Ref<HTMLDivElement> }) {
    return (
        <div
            ref={ref}
            className={cn(
                "flex-1 overflow-y-auto px-4 py-4",
                "meeting-scrollbar",
                className
            )}
        >
            {children}
        </div>
    );
}