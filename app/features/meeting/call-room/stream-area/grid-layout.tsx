import type { MeetingParticipant } from "../../core/modals";
import { VideoQualityLevel } from "../../core/modals";
import { useCallRoomStore } from "../store";
import { ParticipantTile } from "./participant-tile";

/**
 * Unified responsive grid layout for all participant counts.
 * Automatically adjusts layout based on participant count:
 * - 1 participant: Centered, large view
 * - 2 participants: Side by side (stacked on mobile)
 * - 3-4 participants: 2x2 grid
 * - 5-6 participants: 3 column grid
 * - 7-9 participants: 3x3 grid
 * - 10+ participants: 4 column grid with scrolling
 */
export function GridLayout({ participants }: { participants: MeetingParticipant[] }) {
    const callRoomStore = useCallRoomStore();
    const count = participants.length;

    const { gridClass, itemClass, quality, showPinButton } = getLayoutConfig(count);

    return (
        <div className="h-full w-full p-2 sm:p-3 md:p-4 flex items-center justify-center">
            <div className={`grid ${gridClass} gap-2 sm:gap-3 w-full max-w-7xl ${count === 1 ? 'max-w-4xl' : ''}`}>
                {participants.map(participant => (
                    <div key={participant.id} className={`group ${itemClass}`}>
                        <ParticipantTile
                            participant={participant}
                            callRoomStore={callRoomStore}
                            quality={quality}
                            showPinButton={showPinButton}
                            className="w-full h-full"
                        />
                    </div>
                ))}
            </div>
        </div>
    );
}

/**
 * Get layout configuration based on participant count
 */
function getLayoutConfig(count: number): {
    gridClass: string;
    itemClass: string;
    quality: VideoQualityLevel;
    showPinButton: boolean;
} {
    if (count <= 1) {
        return {
            gridClass: "grid-cols-1 place-items-center",
            itemClass: "aspect-video w-full",
            quality: VideoQualityLevel.HIGH,
            showPinButton: true,
        };
    }

    if (count === 2) {
        return {
            gridClass: "grid-cols-1 md:grid-cols-2",
            itemClass: "aspect-video",
            quality: VideoQualityLevel.HIGH,
            showPinButton: true,
        };
    }

    if (count <= 4) {
        return {
            gridClass: "grid-cols-2",
            itemClass: "aspect-video",
            quality: VideoQualityLevel.MEDIUM,
            showPinButton: true,
        };
    }

    if (count <= 6) {
        return {
            gridClass: "grid-cols-2 md:grid-cols-3",
            itemClass: "aspect-video",
            quality: VideoQualityLevel.MEDIUM,
            showPinButton: true,
        };
    }

    if (count <= 9) {
        return {
            gridClass: "grid-cols-2 md:grid-cols-3",
            itemClass: "aspect-video",
            quality: VideoQualityLevel.LOW,
            showPinButton: true,
        };
    }

    // 10+ participants
    return {
        gridClass: "grid-cols-2 md:grid-cols-3 lg:grid-cols-4",
        itemClass: "aspect-video",
        quality: VideoQualityLevel.LOW,
        showPinButton: true,
    };
}
