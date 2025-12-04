import type { MeetingParticipant } from "../../core/modals";
import type { CallRoomStore } from "../store";
import { useCallRoomStore } from "../store";
import { ParticipantTile } from "./common";

/**
 * Responsive grid layout for 3+ participants
 * Automatically adjusts grid columns based on participant count
 */
export function GridLayout({ participants }: { participants: MeetingParticipant[] }) {
    const callRoomStore = useCallRoomStore();
    const count = participants.length;

    // Determine grid columns based on participant count
    const gridClass = getGridClass(count);

    return (
        <div className={`grid ${gridClass} gap-3 p-4 h-full w-full content-center`}>
            {participants.map(participant => (
                <div key={participant.id} className="group aspect-video">
                    <ParticipantTile
                        participant={participant}
                        callRoomStore={callRoomStore}
                        size={count <= 4 ? "lg" : "md"}
                        quality={count <= 4 ? "medium" : "low"}
                        className="w-full h-full"
                    />
                </div>
            ))}
        </div>
    );
}

/**
 * Get appropriate grid class based on participant count
 */
function getGridClass(count: number): string {
    if (count <= 4) {
        return "grid-cols-2";
    }
    if (count <= 6) {
        return "grid-cols-3";
    }
    if (count <= 9) {
        return "grid-cols-3 lg:grid-cols-3";
    }
    // 10+ participants
    return "grid-cols-3 lg:grid-cols-4";
}
