import { Button } from "@/ui/components/button";
import { useMeetingStore } from "./context";

export function PreSessionView() {
    const meetingStore = useMeetingStore();
    const meetingDetails = meetingStore.meetingDetails;

    return (
        <div className="flex flex-col flex-1 h-full items-center justify-center bg-neutral-900 text-white p-4">
            <div className="w-full max-w-md p-8 rounded-2xl bg-neutral-800 shadow-2xl border border-white/5 text-center space-y-6">
                <h2 className="text-2xl font-semibold tracking-tight">Ready to join?</h2>

                <div className="space-y-2 text-neutral-400">
                    <p>You are about to join the session as</p>
                    <div className="text-white font-medium text-lg">{meetingDetails.userName}</div>
                </div>

                <div className="pt-4">
                    <Button
                        onClick={() => meetingStore.joinMeeting()}
                        className="w-full py-6 text-lg font-medium bg-primary-600 hover:bg-primary-500 transition-all shadow-lg shadow-primary-600/20"
                    >
                        Join Meeting
                    </Button>
                </div>

                <p className="text-xs text-neutral-500">
                    Session ID: <span className="font-mono">{meetingDetails.sessionId}</span>
                </p>
            </div>
        </div>
    );
}
