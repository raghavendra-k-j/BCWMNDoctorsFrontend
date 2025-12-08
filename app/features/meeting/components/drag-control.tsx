import { meetingNamespace } from "@/i18n/namespaces";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/ui/components/tooltip/tooltip";
import { cn } from "@/ui/utils/cn";
import { GripHorizontal, Maximize2, Minimize2, X } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import { useOptionalInAppMeetingStore } from "../in-app";

interface WindowControlButtonProps {
    onClick: () => void;
    children: React.ReactNode;
    className?: string;
    tooltip: string;
}

function WindowControlButton({ onClick, children, className, tooltip }: WindowControlButtonProps) {
    return (
        <Tooltip>
            <TooltipTrigger asChild>
                <button
                    onClick={onClick}
                    className={cn(
                        "group p-1 rounded hover:bg-(--meeting-hover) transition-colors",
                        className
                    )}
                >
                    {children}
                </button>
            </TooltipTrigger>
            <TooltipContent>{tooltip}</TooltipContent>
        </Tooltip>
    );
}

/**
 * Drag handle for the floating in-app meeting window.
 * Shows window controls (minimize/maximize, close) and provides drag functionality.
 * When maximized, dragging is disabled and a tooltip indicates to minimize first.
 */
export function DragHandle() {
    const inAppStore = useOptionalInAppMeetingStore();
    const { t } = useTranslation([meetingNamespace]);
    
    // Determine the tooltip for the grip icon based on maximized state
    const isMaximized = inAppStore?.isMaximized ?? false;
    const gripTooltip = isMaximized 
        ? t("window.minimizeToMove") 
        : t("window.move");
    
    // Handle click on grip area when maximized - auto-minimize to allow moving
    const handleGripClick = () => {
        if (isMaximized && inAppStore) {
            inAppStore.minimize();
        }
    };

    return (
        <div 
            className={cn(
                "floating-window-drag-handle relative flex items-center justify-center shrink-0 h-7 bg-(--meeting-bg) hover:bg-(--meeting-surface) transition-colors border-b border-(--meeting-border-default)",
                isMaximized ? "cursor-default" : "cursor-move"
            )}
        >
            {/* Center grip icon - clickable when maximized to auto-minimize */}
            <Tooltip>
                <TooltipTrigger asChild>
                    <button
                        onClick={handleGripClick}
                        className={cn(
                            "flex items-center justify-center",
                            isMaximized ? "cursor-default hover:text-(--meeting-text-secondary)" : "cursor-move"
                        )}
                        type="button"
                    >
                        <GripHorizontal className="size-4 text-(--meeting-text-tertiary)" />
                    </button>
                </TooltipTrigger>
                <TooltipContent>{gripTooltip}</TooltipContent>
            </Tooltip>
            
            {/* Window controls positioned on the right */}
            {inAppStore && (
                <Observer>
                    {() => (
                        <div className="absolute right-2 flex items-center gap-0.5 pointer-events-auto">
                            <WindowControlButton 
                                onClick={() => inAppStore.toggleMaximize()}
                                tooltip={inAppStore.isMaximized ? t("window.restore") : t("window.maximize")}
                            >
                                {inAppStore.isMaximized 
                                    ? <Minimize2 className="size-3.5 text-(--meeting-text-secondary)" />
                                    : <Maximize2 className="size-3.5 text-(--meeting-text-secondary)" />
                                }
                            </WindowControlButton>
                            
                            <WindowControlButton 
                                onClick={() => inAppStore.close()}
                                tooltip={t("window.close")}
                                className="hover:bg-(--meeting-action-btn-destructive-soft-bg-hover)"
                            >
                                <X className="size-3.5 text-(--meeting-text-secondary) group-hover:text-(--meeting-action-btn-destructive-soft-text)" />
                            </WindowControlButton>
                        </div>
                    )}
                </Observer>
            )}
        </div>
    );
}
