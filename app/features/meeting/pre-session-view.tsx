import { Button } from "@/ui/components/button";
import { useMeetingStore } from "./context";

export function PreSessionView() {
    const meetingStore = useMeetingStore();
    const meetingDetails = meetingStore.meetingDetails;

    return (
        <div className="flex flex-col flex-1 h-full items-center justify-center bg-[#0c0a09] text-stone-200 p-4">
            <div className="w-full max-w-md p-10 rounded-[2.5rem] bg-[#1c1917] shadow-2xl border border-white/5 text-center space-y-8 ring-1 ring-white/5">
                <div className="space-y-2">
                    <h2 className="text-3xl font-semibold tracking-tight text-white">Ready to join?</h2>
                    <p className="text-stone-400">Please verify your details before entering.</p>
                </div>

                <div className="py-8 px-6 rounded-2xl bg-[#292524]/50 border border-white/5 space-y-1">
                    <p className="text-sm text-stone-500 uppercase tracking-wider font-medium">Joining as</p>
                    <div className="text-white font-medium text-xl">{meetingDetails.userName}</div>
                </div>

                <div className="pt-2">
                    <Button
                        onClick={() => meetingStore.joinMeeting()}
                        className="w-full py-7 text-lg font-medium rounded-2xl bg-orange-600 hover:bg-orange-500 text-white transition-all shadow-xl shadow-orange-900/20 active:scale-[0.98]"
                    >
                        Join Meeting
                    </Button>
                </div>

                <p className="text-xs text-stone-600 font-mono">
                    ID: {meetingDetails.sessionId}
                </p>
            </div>
        </div>
    );
}
