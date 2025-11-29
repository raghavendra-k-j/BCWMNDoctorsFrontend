import { MeetingControls } from "./components";
import { MeetingStreamArea } from "./components/meeting-stream-area";

export function InSessionView() {
    return (
        <div className="w-full h-full flex flex-col flex-1 meeting-root overflow-hidden">
            <MeetingStreamArea />
            <MeetingControls />
        </div>
    );
}
