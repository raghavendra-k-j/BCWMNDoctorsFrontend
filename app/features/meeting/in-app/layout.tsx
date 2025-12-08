import { MeetingViewMode } from "@/features/meeting/models";
import { PortalContainerProvider } from "@/ui/components/portal-provider";
import { Observer } from "mobx-react-lite";
import { lazy, Suspense, useRef, useState, useEffect } from "react";
import { Rnd } from "react-rnd";
import { InAppMeetingContext, useInAppMeetingStore } from "./context";
import { DisplayMode, InAppMeetingStore, MINIMIZED_SIZE } from "./store";

const MeetingView = lazy(() => import("@/features/meeting/view"));

export function InAppMeetingLayout({ children }: { children: React.ReactNode }) {
    const storeRef = useRef<InAppMeetingStore | null>(null);
    if (!storeRef.current) {
        storeRef.current = new InAppMeetingStore();
    }
    const store = storeRef.current;
    return (
        <InAppMeetingContext.Provider value={store}>
            <div className="relative h-full overflow-y-hidden flex-1">
                {children}
                <FloatingMeetingView />
            </div>
        </InAppMeetingContext.Provider>
    );
}


function FloatingMeetingView() {
    const store = useInAppMeetingStore();
    const [containerEl, setContainerEl] = useState<HTMLDivElement | null>(null);
    const rndRef = useRef<Rnd | null>(null);

    // Handle display mode changes
    useEffect(() => {
        const rnd = rndRef.current;
        if (!rnd || !store.meetingLink) return;

        const mode = store.displayMode;
        
        if (mode === DisplayMode.MAXIMIZED) {
            // Full window
            rnd.updateSize({ width: window.innerWidth, height: window.innerHeight });
            rnd.updatePosition({ x: 0, y: 0 });
        } else {
            // Minimized: 360 × 740, positioned in bottom-right corner
            const x = window.innerWidth - MINIMIZED_SIZE.width - 20;
            const y = Math.max(20, window.innerHeight - MINIMIZED_SIZE.height - 20);
            rnd.updateSize(MINIMIZED_SIZE);
            rnd.updatePosition({ x, y });
        }
    }, [store.displayMode, store.meetingLink]);

    return (<Observer>
        {() => {
            if (!store.meetingLink) {
                return null;
            }

            const isMaximized = store.isMaximized;

            return (<Suspense fallback={<div>Loading...</div>}>
                <Rnd
                    ref={rndRef}
                    bounds="window"
                    className="z-[1000]"
                    style={{
                        transition: 'width 0.2s ease, height 0.2s ease',
                    }}
                    dragHandleClassName="floating-window-drag-handle"
                    minWidth={MINIMIZED_SIZE.width}
                    minHeight={400}
                    enableResizing={!isMaximized}
                    disableDragging={isMaximized}
                    default={{
                        width: window.innerWidth,
                        height: window.innerHeight,
                        x: 0,
                        y: 0,
                    }}
                >
                    <div
                        ref={setContainerEl}
                        className="h-full w-full overflow-hidden rounded-2xl shadow-2xl border border-white/10"
                    >
                        <PortalContainerProvider container={containerEl}>
                            <Suspense fallback={<div className="h-full w-full bg-black flex items-center justify-center text-white">Loading...</div>}>
                                <MeetingView
                                    meetingLink={store.meetingLink!}
                                    autoJoin={true}
                                    viewMode={MeetingViewMode.IN_APP}
                                />
                            </Suspense>
                        </PortalContainerProvider>
                    </div>
                </Rnd>
            </Suspense>
            );
        }}
    </Observer>);
}
