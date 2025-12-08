import { cn } from "@/ui/utils/cn";
import { Slot } from "@radix-ui/react-slot";
import { GripHorizontal, Maximize2, Minimize2, X } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useContext } from "react";
import { MeetingContext } from "../context";
import { useOptionalInAppMeetingStore } from "../in-app";
import { MeetingViewMode } from "../models";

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

function DragHandle() {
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

export function CallRoomRoot({ children, className }: { children: React.ReactNode, className?: string }) {
    const meetingStore = useContext(MeetingContext);
    const isInAppMode = meetingStore?.viewMode === MeetingViewMode.IN_APP;
    
    return (
        <div className={cn("@container meeting-bg flex-1 h-full overflow-y-hidden meeting-text-default flex flex-col", className)}>
            {isInAppMode && <DragHandle />}
            <div className="flex-1 min-h-0 flex flex-col">
                {children}
            </div>
        </div>
    );
}

export function CallRoomScrollablePageContent({ children, asChild = false, className }: { children: React.ReactNode; asChild?: boolean; className?: string }) {
    const Comp = asChild ? Slot : "main";
    return (
        <CallRoomRoot>
            <Comp className={cn("flex-1 h-full overflow-y-auto meeting-scrollbar", className)}>
                {children}
            </Comp>
        </CallRoomRoot>
    );
}

export function CallRoomCenteredFallback({ children, innerClassName }: { children: React.ReactNode; innerClassName?: string }) {
    return (
        <CallRoomRoot>
            <div className={cn("flex flex-col justify-center items-center h-full p-4 @md:p-6", innerClassName)}>
                {children}
            </div>
        </CallRoomRoot>
    );
}