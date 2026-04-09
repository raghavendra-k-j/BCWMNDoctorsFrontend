/**
 * In-App Meeting Layout
 *
 * Provides the meeting infrastructure for the admin section:
 * - Creates and manages the {@link InAppMeetingStore} singleton (via React context)
 * - Renders a draggable/resizable floating window for the meeting call room
 * - The call room is shown when `store.joinParams` is set, hidden otherwise
 *
 * Architecture:
 * ```
 * AdminLayoutView
 *   └─ InAppMeetingLayout (this file — creates store, provides context)
 *       ├─ children (AdminAppBar + Sidebar + Outlet)
 *       └─ DraggableWindowFrame (shown when joinParams is set)
 *           └─ MeetingView (lazy loaded call room)
 * ```
 */

import { MeetingViewMode } from "@/features/meeting/models";
import { meetingNamespace } from "@/i18n/namespaces";
import { PortalContainerProvider } from "@/ui/components/portal-provider";
import { cn } from "@/ui/utils/cn";
import { reaction } from "mobx";
import { Observer } from "mobx-react-lite";
import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Rnd } from "react-rnd";
import { MEETING_CONST } from "../constants";
import { InAppMeetingContext } from "./context";
import { DisplayMode, InAppMeetingStore } from "./store";
import { setGlobalInAppMeetingStore } from "./global-registry";

const MeetingView = lazy(() => import("@/features/meeting/view"));

//Code Review: COMPLETED
export function InAppMeetingLayout({ children }: { children: React.ReactNode }) {
    const store = useMemo(() => new InAppMeetingStore(), []);
    useEffect(() => {
        // Register store in global registry
        setGlobalInAppMeetingStore(store);
        store.mount();
        return () => {
            store.unmount();
            // Unregister store from global registry
            setGlobalInAppMeetingStore(null);
        };
    }, [store]);
    return (
        <InAppMeetingContext.Provider value={store}>
            <div className="relative h-full overflow-y-hidden flex-1">
                {children}
                <Observer>
                    {() => {
                        if (store.joinParams) {
                            return (
                                <DraggableWindowFrame store={store}>
                                    <Suspense fallback={<LoadingSpinner />}>
                                        <MeetingView
                                            meetingLink={store.joinParams.meetingLink}
                                            autoJoin={true}
                                            viewMode={MeetingViewMode.IN_APP}
                                            participantId={store.joinParams.participantId}
                                            password={store.joinParams.password}
                                        />
                                    </Suspense>
                                </DraggableWindowFrame>
                            )
                        }
                        return null;
                    }}
                </Observer>
            </div>
        </InAppMeetingContext.Provider>
    );
}

function LoadingSpinner() {
    const { t } = useTranslation(meetingNamespace);
    return (
        <div className="h-full w-full bg-(--meeting-bg) flex items-center justify-center text-(--meeting-text-default)">
            {t("meetingDetails.loader")}
        </div>
    );
}

/**
 * Internal frame component that handles the drag-and-drop mechanics, window sizing, and portal context.
 */
function DraggableWindowFrame({
    store,
    children
}: {
    store: InAppMeetingStore;
    children: React.ReactNode;
}) {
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
            // Minimized: use constants, positioned in bottom-left corner
            const x = MEETING_CONST.IN_APP_WINDOW_SIZE.EDGE_PADDING;
            const y = Math.max(
                MEETING_CONST.IN_APP_WINDOW_SIZE.EDGE_PADDING,
                window.innerHeight - MEETING_CONST.IN_APP_WINDOW_SIZE.DEFAULT_HEIGHT - MEETING_CONST.IN_APP_WINDOW_SIZE.EDGE_PADDING
            );
            rnd.updateSize({
                width: MEETING_CONST.IN_APP_WINDOW_SIZE.DEFAULT_WIDTH,
                height: MEETING_CONST.IN_APP_WINDOW_SIZE.DEFAULT_HEIGHT
            });
            rnd.updatePosition({ x, y });
        }
    }, []);

    // Handle display mode changes using MobX reaction
    useEffect(() => {
        // Run immediately on mount
        updateWindowState(store.displayMode);

        // Set up reaction to observe displayMode changes
        const disposer = reaction(
            () => store.displayMode,
            (displayMode) => {
                updateWindowState(displayMode);
            }
        );

        return () => disposer();
    }, [store, updateWindowState]);

    // Handle window resize when maximized
    useEffect(() => {
        const handleResize = () => {
            if (store.displayMode === DisplayMode.MAXIMIZED) {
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

    return (
        <Observer>
            {() => (<Rnd
                ref={rndRef}
                bounds="window"
                className="z-1000"
                style={{
                    transition: 'width 0.2s ease, height 0.2s ease, transform 0.2s ease',
                }}
                dragHandleClassName="floating-window-drag-handle"
                minWidth={MEETING_CONST.IN_APP_WINDOW_SIZE.MIN_WIDTH}
                minHeight={MEETING_CONST.IN_APP_WINDOW_SIZE.MIN_HEIGHT}
                enableResizing={store.isMinimized}
                disableDragging={store.isMaximized}
                default={{
                    width: window.innerWidth,
                    height: window.innerHeight,
                    x: 0,
                    y: 0,
                }}
            >
                <div
                    ref={setContainerEl}
                    className={cn(
                        "h-full w-full overflow-hidden",
                        !store.isMaximized && "rounded-(--meeting-radius-lg) shadow-2xl border border-(--meeting-elevated-border)"
                    )}
                >
                    <PortalContainerProvider container={containerEl}>
                        {children}
                    </PortalContainerProvider>
                </div>
            </Rnd>)}
        </Observer>
    );
}
