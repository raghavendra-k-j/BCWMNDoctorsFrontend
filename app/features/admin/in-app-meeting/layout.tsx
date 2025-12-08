import { MeetingViewMode } from "@/features/meeting/models";
import { PortalContainerProvider } from "@/ui/components/portal-provider";
import { Observer } from "mobx-react-lite";
import { lazy, Suspense, useRef, useState } from "react";
import { Rnd } from "react-rnd";
import { InAppMeetingContext, useInAppMeetingStore } from "./context";
import { InAppMeetingStore } from "./store";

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

    return (<Observer>
        {() => {
            if (!store.meetingLink) {
                return null;
            }
            return (<Suspense fallback={<div>Loading...</div>}>
                <Rnd
                    bounds="window"
                    className="z-[1000]"
                    dragHandleClassName="floating-window-drag-handle"
                    minWidth={100}
                    minHeight={100}
                    default={{
                        width: window.innerWidth,
                        height: window.innerHeight,
                        x: 0,
                        y: 0,
                    }}
                >
                    <div
                        ref={setContainerEl}
                        className="@container h-full w-full overflow-hidden rounded-2xl"
                    >
                        <PortalContainerProvider container={containerEl}>
                            <Suspense fallback={<div>Loading...</div>}>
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