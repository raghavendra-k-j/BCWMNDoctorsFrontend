"use client";

import { Dialog, DialogContent } from "@/ui/components/dialog/dialog";
import { cn } from "@/ui/utils/cn";
import { Minimize2, X } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { lazy, Suspense, useRef } from "react";
import { MeetingPageAppBar, MeetingPageRoot } from "@/features/meeting/components/page-components";
import { InAppMeetingContext, useInAppMeetingStore } from "./context";
import { InAppMeetingStore, MeetingDisplayMode } from "./store";

const MeetingView = lazy(() => import("@/features/meeting/view"));

// #region InAppMeetingLayout
/**
 * InAppMeetingLayout - Wraps children with InAppMeetingContext and renders meeting UI
 * 
 * This layout provides the InAppMeetingStore context and renders the meeting
 * modal/floating window based on the current meeting state.
 * 
 * @example
 * ```tsx
 * // In your app layout
 * <InAppMeetingLayout>
 *     <YourAppContent />
 * </InAppMeetingLayout>
 * 
 * // Then in any child component
 * const inAppMeetingStore = useInAppMeetingStore();
 * inAppMeetingStore.joinMeeting("meeting-link");
 * ```
 */
export function InAppMeetingLayout({ children }: { children: React.ReactNode }) {
    const storeRef = useRef<InAppMeetingStore | null>(null);
    if (!storeRef.current) {
        storeRef.current = new InAppMeetingStore();
    }
    const store = storeRef.current;

    return (
        <InAppMeetingContext.Provider value={store}>
            {children}
            <Observer>
                {() => store.isActive ? <InAppMeetingUI /> : null}
            </Observer>
        </InAppMeetingContext.Provider>
    );
}
// #endregion


// #region InAppMeetingUI
/**
 * The meeting UI component that renders based on display mode
 */
function InAppMeetingUI() {
    const store = useInAppMeetingStore();

    return (
        <Observer>
            {() => {
                switch (store.displayMode) {
                    case MeetingDisplayMode.FULL:
                        return <FullScreenMeeting />;
                    case MeetingDisplayMode.MINIMIZED:
                        return <MinimizedMeeting />;
                    case MeetingDisplayMode.HIDDEN:
                        // When hidden, we still render the meeting but visually hide it
                        // This keeps the connection active
                        return <HiddenMeeting />;
                    default:
                        return null;
                }
            }}
        </Observer>
    );
}
// #endregion


// #region Full Screen Meeting
function FullScreenMeeting() {
    const store = useInAppMeetingStore();
    const meetingLink = store.meetingLink;

    if (!meetingLink) return null;

    const handleClose = () => {
        store.leaveMeeting();
    };

    const handleMinimize = () => {
        store.minimize();
    };

    return (
        <Dialog open={true} onOpenChange={(open) => !open && handleClose()}>
            <DialogContent
                className={cn(
                    // Full screen - no margins, no border radius
                    "max-w-none w-screen h-screen max-h-screen p-0",
                    // Remove gap between elements
                    "gap-0",
                    // Ensure proper overflow handling
                    "overflow-hidden",
                    // No border radius for true full screen
                    "rounded-none",
                    // Remove border for seamless look
                    "border-0"
                )}
            >
                {/* Control buttons */}
                <div className="absolute top-4 right-4 z-50 flex items-center gap-2">
                    {/* Minimize button */}
                    <button
                        onClick={handleMinimize}
                        className={cn(
                            "flex items-center justify-center",
                            "size-10 rounded-full",
                            "bg-surface/80 backdrop-blur-sm",
                            "border border-default",
                            "text-secondary hover:text-default",
                            "transition-all duration-200",
                            "hover:bg-surface hover:scale-105",
                            "focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
                        )}
                        aria-label="Minimize meeting"
                    >
                        <Minimize2 className="size-5" />
                    </button>

                    {/* Close button */}
                    <button
                        onClick={handleClose}
                        className={cn(
                            "flex items-center justify-center",
                            "size-10 rounded-full",
                            "bg-surface/80 backdrop-blur-sm",
                            "border border-default",
                            "text-secondary hover:text-default",
                            "transition-all duration-200",
                            "hover:bg-surface hover:scale-105",
                            "focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
                        )}
                        aria-label="Close meeting"
                    >
                        <X className="size-5" />
                    </button>
                </div>

                {/* Meeting content */}
                <div className="w-full h-full overflow-hidden">
                    <Suspense fallback={<MeetingFallback />}>
                        <MeetingView meetingLink={meetingLink} />
                    </Suspense>
                </div>
            </DialogContent>
        </Dialog>
    );
}
// #endregion


// #region Minimized Meeting
function MinimizedMeeting() {
    const store = useInAppMeetingStore();
    const meetingLink = store.meetingLink;

    if (!meetingLink) return null;

    const handleMaximize = () => {
        store.maximize();
    };

    const handleClose = () => {
        store.leaveMeeting();
    };

    return (
        <div
            className={cn(
                // Positioning - bottom right corner
                "fixed bottom-6 right-6 z-[100]",
                // Size
                "w-80 h-48",
                // Styling
                "rounded-xl overflow-hidden",
                "shadow-2xl",
                "border border-default",
                "bg-surface"
            )}
        >
            {/* Control bar */}
            <div className="absolute top-0 left-0 right-0 z-10 flex items-center justify-between px-3 py-2 bg-gradient-to-b from-black/60 to-transparent">
                <span className="text-xs font-medium text-white">Meeting in progress</span>
                <div className="flex items-center gap-1">
                    <button
                        onClick={handleMaximize}
                        className="p-1.5 rounded-md hover:bg-white/20 transition-colors"
                        aria-label="Maximize meeting"
                    >
                        <Minimize2 className="size-4 text-white rotate-180" />
                    </button>
                    <button
                        onClick={handleClose}
                        className="p-1.5 rounded-md hover:bg-white/20 transition-colors"
                        aria-label="Close meeting"
                    >
                        <X className="size-4 text-white" />
                    </button>
                </div>
            </div>

            {/* Click to maximize overlay */}
            <button
                onClick={handleMaximize}
                className="absolute inset-0 z-5 cursor-pointer"
                aria-label="Click to maximize meeting"
            />

            {/* Meeting content - scaled down preview */}
            <div className="w-full h-full pointer-events-none">
                <Suspense fallback={<MeetingFallback />}>
                    <MeetingView meetingLink={meetingLink} />
                </Suspense>
            </div>
        </div>
    );
}
// #endregion


// #region Hidden Meeting
function HiddenMeeting() {
    const store = useInAppMeetingStore();
    const meetingLink = store.meetingLink;

    if (!meetingLink) return null;

    // Render offscreen but keep the connection active
    return (
        <div className="fixed -left-[9999px] -top-[9999px] w-1 h-1 overflow-hidden">
            <Suspense fallback={null}>
                <MeetingView meetingLink={meetingLink} />
            </Suspense>
        </div>
    );
}
// #endregion


// #region Fallback
function MeetingFallback() {
    return (
        <MeetingPageRoot>
            <MeetingPageAppBar />
        </MeetingPageRoot>
    );
}
// #endregion
