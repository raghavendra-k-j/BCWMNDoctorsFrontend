import { useEffect, useRef } from "react";
import { VideoPlayerContainer } from "../../components/video-player-container";
import type { CallRoomStore } from "../store";

export interface RemoteScreenSharePreviewProps {
    callRoomStore: CallRoomStore;
    sharerId: number;
}

/**
 * Displays a remote user's screen share in the meeting.
 *
 * This component handles attaching and displaying screen shares from other participants.
 * It manages the lifecycle of screen share elements and handles React StrictMode's
 * double-mounting behavior.
 */
export function RemoteScreenSharePreview({ callRoomStore, sharerId }: RemoteScreenSharePreviewProps) {
    const containerRef = useRef<HTMLDivElement>(null);
    const versionRef = useRef(0);
    const spotlightStore = callRoomStore.spotlightStore;

    useEffect(() => {
        const container = containerRef.current;
        if (!container) {
            return;
        }

        // VERSIONING SYSTEM: Handle React StrictMode's double-mounting
        // React StrictMode runs effects twice in development to detect side effects.
        // This causes race conditions where the first mount's async operation
        // completes after the second mount has already started.
        // We use versioning to ensure only the latest effect instance manages the element.

        // Increment version for this effect instance (starts at 1, 2, 3...)
        const currentVersion = ++versionRef.current;

        // Track the element attached by this specific effect instance
        let attachedElement: HTMLElement | null = null;

        const attachShare = async () => {
            // Clean up any stale video-player elements from previous failed attempts
            const existingPlayers = container.querySelectorAll('video-player');
            existingPlayers.forEach(el => el.remove());

            // Attach the screen share view
            const shareElement = await spotlightStore.attachRemoteShareView(sharerId, container);

            // VERSION CHECK: Has a newer effect started while we were waiting?
            // If currentVersion !== versionRef.current, a newer effect has started
            // This means React StrictMode's second mount has superseded this one
            if (currentVersion !== versionRef.current) {
                // Clean up this element silently - don't call detachRemoteShareView
                // because the newer effect will handle the proper cleanup
                if (shareElement) {
                    shareElement.remove();
                }
                return; // Exit early, this effect is no longer current
            }

            // This effect is still current, store the attached element for cleanup
            if (shareElement) {
                attachedElement = shareElement;
            }
        };

        attachShare();

        return () => {
            // CLEANUP: Only clean up if this is still the current version
            // This prevents the first StrictMode mount from cleaning up
            // the element that the second mount just attached
            if (currentVersion === versionRef.current && attachedElement) {
                attachedElement.remove();
                spotlightStore.detachRemoteShareView(sharerId);
            }
        };
    }, [sharerId, spotlightStore]);

    return <VideoPlayerContainer
        ref={containerRef}
        className="w-full h-full remote-screen-share-container"
    />;
}
