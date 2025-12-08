import type { MeetingParticipant } from "../../core/modals";
import { VideoQualityLevel } from "../../core/modals";
import { useCallRoomStore } from "../store";
import { ParticipantTile } from "./participant-tile";

/**
 * Unified responsive grid layout for all participant counts.
 * Automatically adjusts layout based on participant count.
 */
export function GridLayout({ participants }: { participants: MeetingParticipant[] }) {
    const callRoomStore = useCallRoomStore();
    const count = participants.length;

    const { gridClass, quality, showPinButton } = getLayoutConfig(count);

    return (
        <div className="h-full w-full overflow-y-auto overflow-x-hidden call-room-scrollbar">
            <div className="p-2 @lg:p-4">
                <div className={`grid ${gridClass} gap-2 @sm:gap-3 w-full`}>
                    {participants.map(participant => (
                        <div key={participant.id} className="aspect-video">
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
        </div>
    );
}

/**
 * Get layout configuration based on participant count
 */
function getLayoutConfig(count: number): {
    gridClass: string;
    quality: VideoQualityLevel;
    showPinButton: boolean;
} {
    if (count <= 1) {
        return {
            gridClass: "grid-cols-1 max-w-3xl mx-auto",
            quality: VideoQualityLevel.HIGH,
            showPinButton: true,
        };
    }

    if (count === 2) {
        return {
            gridClass: "grid-cols-1 @md:grid-cols-2",
            quality: VideoQualityLevel.HIGH,
            showPinButton: true,
        };
    }

    if (count <= 4) {
        return {
            gridClass: "grid-cols-2",
            quality: VideoQualityLevel.MEDIUM,
            showPinButton: true,
        };
    }

    if (count <= 6) {
        return {
            gridClass: "grid-cols-2 @md:grid-cols-3",
            quality: VideoQualityLevel.MEDIUM,
            showPinButton: true,
        };
    }

    if (count <= 9) {
        return {
            gridClass: "grid-cols-2 @md:grid-cols-3",
            quality: VideoQualityLevel.LOW,
            showPinButton: true,
        };
    }

    // 10+ participants
    return {
        gridClass: "grid-cols-2 @md:grid-cols-3 @lg:grid-cols-4",
        quality: VideoQualityLevel.LOW,
        showPinButton: true,
    };
}
