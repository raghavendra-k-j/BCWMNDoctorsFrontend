import { cn } from "@/ui/utils/cn";
import { GripHorizontal, Maximize2, Minimize2, X } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useOptionalInAppMeetingStore } from "../in-app";

function WindowControlButton({ 
    onClick, 
    children, 
    className,
    title 
}: { 
    onClick: () => void; 
    children: React.ReactNode; 
    className?: string;
    title?: string;
}) {
    return (
        <button
            onClick={onClick}
            className={cn(
                "p-1 rounded hover:bg-white/10 transition-colors",
                className
            )}
            title={title}
        >
            {children}
        </button>
    );
}

export function DragHandle() {
    const inAppStore = useOptionalInAppMeetingStore();
    
    return (
        <div className="floating-window-drag-handle relative flex items-center justify-center shrink-0 h-7 cursor-move bg-(--meeting-bg) hover:bg-(--meeting-surface) transition-colors border-b border-(--meeting-border-default)">
            {/* Center grip icon */}
            <GripHorizontal className="size-4 text-(--meeting-text-tertiary)" />
            
            {/* Window controls positioned on the right */}
            {inAppStore && (
                <Observer>
                    {() => (
                        <div className="absolute right-2 flex items-center gap-0.5 pointer-events-auto">
                            <WindowControlButton 
                                onClick={() => inAppStore.toggleMaximize()}
                                title={inAppStore.isMaximized ? "Restore" : "Maximize"}
                            >
                                {inAppStore.isMaximized 
                                    ? <Minimize2 className="size-3.5 text-(--meeting-text-secondary)" />
                                    : <Maximize2 className="size-3.5 text-(--meeting-text-secondary)" />
                                }
                            </WindowControlButton>
                            
                            <WindowControlButton 
                                onClick={() => inAppStore.close()}
                                title="Close"
                                className="hover:bg-red-500/20"
                            >
                                <X className="size-3.5 text-(--meeting-text-secondary) hover:text-red-400" />
                            </WindowControlButton>
                        </div>
                    )}
                </Observer>
            )}
        </div>
    );
}
