import { Observer } from "mobx-react-lite";
import { useCallRoomStore } from "./store";
import { GridLayout } from "./stream-area/grid-layout";
import { SpotlightLayout } from "./stream-area/spotlight-layout";

export function CallRoomStreamArea() {
    const callRoomStore = useCallRoomStore();
    return (<div className="flex-1 min-h-0 overflow-hidden">
        <Observer>
            {() => {
                const spotlightStore = callRoomStore.spotlightStore;
                const shouldShowSpotlight = spotlightStore.shouldShowSpotlight;
                const participants = callRoomStore.participants;

                if (shouldShowSpotlight) {
                    return (
                        <SpotlightLayout
                            callRoomStore={callRoomStore}
                            participants={participants}
                        />
                    );
                }

                return (<GridLayout participants={participants} />);
            }}
        </Observer>
    </div>);
}