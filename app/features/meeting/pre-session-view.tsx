import { Button } from "@/ui/components/button";
import { Observer } from "mobx-react-lite";
import { useMeetingStore } from "./context";

export function PreSessionView() {
    const meetingStore = useMeetingStore();
    const meetingDetails = meetingStore.meetingDetails;
    return (
        <div>
            <div>
                <div>
                    <h2>Ready to join?</h2>
                    <p>Please verify your details before entering.</p>
                </div>

                <div>
                    <p>Joining as</p>
                    <div>{meetingDetails.userName}</div>
                </div>

                <Observer>
                    {() => (<Button
                        loading={meetingStore.sessionStore.joinState.isLoading}
                        onClick={() => meetingStore.sessionStore.joinMeeting()}
                    >
                        Join Meeting
                    </Button>)}
                </Observer>

                <p>ID: {meetingDetails.sessionId}</p>
            </div>
        </div>
    );
}
