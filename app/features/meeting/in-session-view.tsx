import { MeetingControls } from "./components";
import { MeetingStreamArea } from "./components/meeting-stream-area";

export function InSessionView() {
    return (
        <div className="flex flex-col h-full w-full bg-meeting-main overflow-hidden">
            <MainContainer />
            <MeetingControls />
        </div>
    );
}

function MainContainer() {
    return (
        <div className="flex-1 min-h-0 w-full flex gap-4 px-4 pt-4 meeting-main-container">
            <MeetingStreamArea />
        </div>
    );
}
