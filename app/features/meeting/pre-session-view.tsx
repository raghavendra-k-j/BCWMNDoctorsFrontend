import { Button } from "@/ui/components/button";
import { useMeetingStore } from "./context";

export function PreSessionView() {
    const meetingStore = useMeetingStore();
    const meetingDetails = meetingStore.meetingDetails;
    return (<div className="flex flex-col flex-1 h-full items-center justify-center">
        <div>User Name: {meetingDetails.userName}</div>
        <div>Session Id: {meetingDetails.sessionId}</div>
        <Button onClick={() => meetingStore.joinMeeting()}>Join Meeting</Button>
    </div>);
}
