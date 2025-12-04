import type { MeetingParticipant } from "../../core/modals";
import type { CallRoomStore } from "../store";
import { ParticipantTile } from "./common";

/**
 * Layout for two participants - side by side on desktop, stacked on mobile
 * This is the most common scenario for 1:1 calls
 */
export function TwoParticipantLayout({ participants, callRoomStore }: {
    participants: MeetingParticipant[];
    callRoomStore: CallRoomStore;
}) {
    const [first, second] = participants;

    return (
        <div className="flex flex-1 h-full p-4 gap-4">
            {/* Two participants side by side with equal space */}
            <div className="group flex-1 min-w-0">
                <ParticipantTile
                    participant={first}
                    callRoomStore={callRoomStore}
                    size="lg"
                    quality="high"
                    className="w-full h-full"
                />
            </div>
            {second && (
                <div className="group flex-1 min-w-0">
                    <ParticipantTile
                        participant={second}
                        callRoomStore={callRoomStore}
                        size="lg"
                        quality="high"
                        className="w-full h-full"
                    />
                </div>
            )}
        </div>
    );
}
