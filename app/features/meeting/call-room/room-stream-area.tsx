import { Observer } from "mobx-react-lite";
import { useCallRoomStore } from "./store";
import { GridLayout } from "./stream-area/grid-layout";
import { SingleParticipantLayout } from "./stream-area/single-participant-layout";
import { SpotlightLayout } from "./stream-area/spotlight-layout";
import { TwoParticipantLayout } from "./stream-area/two-participant-layout";

export function CallRoomStreamArea() {
    const callRoomStore = useCallRoomStore();

    return (<Observer>
        {() => {
            const spotlightStore = callRoomStore.spotlightStore;
            const shouldShowSpotlight = spotlightStore.shouldShowSpotlight;
            const participants = callRoomStore.participants;
            const count = participants.length;

            // Priority 1: Spotlight mode (pinned user or screen share)
            if (shouldShowSpotlight) {
                return (
                    <SpotlightLayout
                        callRoomStore={callRoomStore}
                        participants={participants}
                    />
                );
            }

            // Priority 2: Layout based on participant count
            if (count === 1) {
                return (
                    <SingleParticipantLayout
                        participant={participants[0]}
                        callRoomStore={callRoomStore}
                    />
                );
            }

            if (count === 2) {
                return (
                    <TwoParticipantLayout
                        participants={participants}
                        callRoomStore={callRoomStore}
                    />
                );
            }

            // 3+ participants: Grid layout
            return (<GridLayout participants={participants} />);
        }}
    </Observer>);
}