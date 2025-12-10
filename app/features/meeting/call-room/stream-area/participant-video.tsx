import { useEffect, useRef } from "react";
import { VideoPlayerContainer } from "../../components/video-player-container";
import type { MeetingParticipant } from "../../core/modals";
import { VideoQualityLevel } from "../../core/modals";
import type { CallRoomStore } from "../store";

/**
 * Displays a participant's video stream.
 * Attaches video from Zoom SDK and handles cleanup.
 * Uses versioning pattern to handle React StrictMode's double-mounting.
 */
export function ParticipantVideo({ participant, callRoomStore, quality = VideoQualityLevel.MEDIUM }: {
    participant: MeetingParticipant;
    callRoomStore: CallRoomStore;
    quality?: VideoQualityLevel;
}) {
    const containerRef = useRef<HTMLDivElement>(null);
    const versionRef = useRef(0);

    useEffect(() => {
        const container = containerRef.current;
        if (!container) return;

        // VERSIONING SYSTEM: Handle React StrictMode's double-mounting
        // Increment version for this effect instance
        const currentVersion = ++versionRef.current;

        // Track the element attached by this specific effect instance
        let attachedElement: HTMLElement | null = null;

        const attachVideo = async () => {
            // Clean up any stale video-player elements from previous failed attempts
            const existingPlayers = container.querySelectorAll('video-player');
            existingPlayers.forEach(el => el.remove());

            // Attach participant's video stream
            const result = await callRoomStore.meetingClient.attachVideo(
                participant.id,
                quality
            );

            // VERSION CHECK: Has a newer effect started while we were waiting?
            if (currentVersion !== versionRef.current) {
                // Clean up this element silently
                if (result instanceof HTMLElement) {
                    result.remove();
                }
                return;
            }

            // This effect is still current, store the attached element for cleanup
            if (result instanceof HTMLElement) {
                attachedElement = result;
                container.appendChild(result);
            }
        };

        attachVideo();

        return () => {
            // CLEANUP: Only clean up if this is still the current version
            if (currentVersion === versionRef.current && attachedElement) {
                attachedElement.remove();
                callRoomStore.meetingClient.detachVideo(participant.id);
            }
        };
    }, [participant.id, callRoomStore, quality]);

    return <VideoPlayerContainer ref={containerRef} className="w-full h-full meeting-video-player" />;
}