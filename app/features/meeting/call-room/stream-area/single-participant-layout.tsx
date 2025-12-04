import type { MeetingParticipant } from "../../core/modals";
import type { CallRoomStore } from "../store";
import { ParticipantTile } from "./common";

/**
 * Layout for a single participant - full screen centered view
 */
export function SingleParticipantLayout({ participant, callRoomStore }: {
    participant: MeetingParticipant;
    callRoomStore: CallRoomStore;
}) {
    return (
        <div className="flex flex-1 h-full p-4 items-center justify-center">
            <div className="group w-full max-w-4xl aspect-video">
                <ParticipantTile
                    participant={participant}
                    callRoomStore={callRoomStore}
                    size="xl"
                    quality="high"
                    showPinButton={false}
                    className="w-full h-full"
                />
            </div>
        </div>
    );
}
