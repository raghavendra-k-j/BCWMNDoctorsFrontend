import { meetingNamespace } from "@/i18n/namespaces";
import { MeetingViewMode } from "@/features/meeting/models";
import { PortalContainerProvider } from "@/ui/components/portal-provider";
import { reaction } from "mobx";
import { Observer } from "mobx-react-lite";
import { lazy, Suspense, useRef, useState, useEffect, useCallback } from "react";
import { useTranslation } from "react-i18next";
import { Rnd } from "react-rnd";
import { IN_APP_MINIMIZED_SIZE, IN_APP_WINDOW_EDGE_PADDING, IN_APP_MIN_WINDOW_HEIGHT, IN_APP_MIN_WINDOW_WIDTH } from "../constants";
import { InAppMeetingContext, useInAppMeetingStore } from "./context";
import { DisplayMode, InAppMeetingStore } from "./store";

const MeetingView = lazy(() => import("@/features/meeting/view"));

/**
 * Initializes the in-app meeting store and wraps the child components within the meeting context.
 * Renders the floating meeting view alongside the main application layout to support picture-in-picture mode.
 */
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


/**
 * Manages the draggable and resizable meeting window using `react-rnd`.
 * Handles transitioning between maximized and minimized display modes based on store state and window events.
 */
function FloatingMeetingView() {
    const store = useInAppMeetingStore();
    const { t } = useTranslation([meetingNamespace]);
    const [containerEl, setContainerEl] = useState<HTMLDivElement | null>(null);
    const rndRef = useRef<Rnd | null>(null);

    // Function to update window size and position based on display mode
    const updateWindowState = useCallback((mode: DisplayMode) => {
        const rnd = rndRef.current;
        if (!rnd) return;

        if (mode === DisplayMode.MAXIMIZED) {
            // Full screen
            rnd.updateSize({ 
                width: window.innerWidth, 
                height: window.innerHeight 
            });
            rnd.updatePosition({ x: 0, y: 0 });
        } else {
            // Minimized: use constants, positioned in bottom-right corner
            const x = window.innerWidth - IN_APP_MINIMIZED_SIZE.width - IN_APP_WINDOW_EDGE_PADDING;
            const y = Math.max(
                IN_APP_WINDOW_EDGE_PADDING, 
                window.innerHeight - IN_APP_MINIMIZED_SIZE.height - IN_APP_WINDOW_EDGE_PADDING
            );
            rnd.updateSize(IN_APP_MINIMIZED_SIZE);
            rnd.updatePosition({ x, y });
        }
    }, []);

    // Handle display mode changes using MobX reaction
    // useEffect doesn't properly react to MobX observable changes - we need reaction
    useEffect(() => {
        // Run immediately on mount if there's a meeting
        if (store.meetingLink) {
            updateWindowState(store.displayMode);
        }

        // Set up reaction to observe displayMode changes
        const disposer = reaction(
            () => ({ displayMode: store.displayMode, meetingLink: store.meetingLink }),
            ({ displayMode, meetingLink }) => {
                if (meetingLink) {
                    updateWindowState(displayMode);
                }
            }
        );

        return () => disposer();
    }, [store, updateWindowState]);

    // Handle window resize when maximized
    useEffect(() => {
        const handleResize = () => {
            if (store.meetingLink && store.displayMode === DisplayMode.MAXIMIZED) {
                const rnd = rndRef.current;
                if (rnd) {
                    rnd.updateSize({ 
                        width: window.innerWidth, 
                        height: window.innerHeight 
                    });
                    rnd.updatePosition({ x: 0, y: 0 });
                }
            }
        };

        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, [store]);

    return (<Observer>
        {() => {
            if (!store.meetingLink || !store.participantId || !store.password) {
                return null;
            }

            const isMaximized = store.isMaximized;
            const loadingText = t("status.loading");

            return (<Suspense fallback={<div>{loadingText}</div>}>
                <Rnd
                    ref={rndRef}
                    bounds="window"
                    className="z-[1000]"
                    style={{
                        transition: 'width 0.2s ease, height 0.2s ease, transform 0.2s ease',
                    }}
                    dragHandleClassName="floating-window-drag-handle"
                    minWidth={IN_APP_MIN_WINDOW_WIDTH}
                    minHeight={IN_APP_MIN_WINDOW_HEIGHT}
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
                        className="h-full w-full overflow-hidden rounded-(--meeting-radius-lg) shadow-2xl border border-(--meeting-elevated-border)"
                    >
                        <PortalContainerProvider container={containerEl}>
                            <Suspense fallback={<div className="h-full w-full bg-(--meeting-bg) flex items-center justify-center text-(--meeting-text-default)">{loadingText}</div>}>
                                <MeetingView
                                    meetingLink={store.meetingLink!}
                                    autoJoin={true}
                                    viewMode={MeetingViewMode.IN_APP}
                                    participantId={store.participantId!}
                                    password={store.password!}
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
