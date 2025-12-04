import { useEffect, useRef } from "react";
import { VideoPlayerContainer } from "../../components/video-player-container";
import type { MeetingParticipant } from "../../core/modals";
import { VideoQualityLevel, VIDEO_QUALITY_MAP } from "../../core/modals";
import type { CallRoomStore } from "../store";

/**
 * Displays a participant's video stream.
 * Attaches video from Zoom SDK and handles cleanup.
 */
export function ParticipantVideo({ participant, callRoomStore, quality = VideoQualityLevel.MEDIUM }: {
    participant: MeetingParticipant;
    callRoomStore: CallRoomStore;
    quality?: VideoQualityLevel;
}) {
    const containerRef = useRef<HTMLDivElement>(null);
    const videoQuality = VIDEO_QUALITY_MAP[quality];

    useEffect(() => {
        const container = containerRef.current;
        if (!container) return;

        let videoElement: HTMLElement | null = null;

        const attachVideo = async () => {
            // Clean up any existing video elements
            const existingVideos = container.querySelectorAll('video, [data-video-player]');
            existingVideos.forEach(el => el.remove());

            // Attach participant's video stream
            const result = await callRoomStore.meetingClient.attachVideo(
                participant.id,
                videoQuality
            );
            if (result instanceof HTMLElement) {
                videoElement = result;
                container.appendChild(result);
            }
        };

        attachVideo();

        return () => {
            // Clean up video element and detach from SDK
            if (videoElement && container.contains(videoElement)) {
                container.removeChild(videoElement);
            }
            callRoomStore.meetingClient.detachVideo(participant.id);
        };
    }, [participant.id, callRoomStore, videoQuality]);

    return <VideoPlayerContainer ref={containerRef} />;
}