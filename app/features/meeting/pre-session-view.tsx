import { Avatar } from "@/ui/components/avatar/avatar";
import { Button } from "@/ui/components/button";
import { cn } from "@/ui/utils/cn";
import { Video } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useMeetingStore } from "./context";

export function PreSessionView() {
    const meetingStore = useMeetingStore();
    const meetingDetails = meetingStore.meetingDetails;

    return (
        <div className="meeting-root flex h-screen w-full items-center justify-center p-4">
            <div className="meeting-panel flex w-full max-w-sm flex-col items-center gap-8 rounded-3xl p-10 text-center shadow-2xl backdrop-blur-xl">

                {/* Icon */}
                <div className="relative">

                    <div className="relative flex size-20 items-center justify-center rounded-full bg-gradient-to-b from-white/10 to-white/5 ring-1 ring-white/10">
                        <Video className="size-10 text-[var(--color-primary-400)] drop-shadow-sm" />
                    </div>
                </div>



                {/* User Info Card */}
                <div className="flex w-full flex-col gap-3 rounded-xl bg-white/5 p-4 ring-1 ring-white/10">
                    <div className="flex items-center gap-3">
                        <Avatar
                            id={meetingDetails.sessionId}
                            name={meetingDetails.userName}
                            sizeClass="size-10"
                            textSizeClass="text-sm"
                        />
                        <div className="flex flex-col items-start">
                            <span className="text-xs font-medium uppercase tracking-wider text-white/40">Joining as</span>
                            <span className="text-sm font-semibold text-white">{meetingDetails.userName}</span>
                        </div>
                    </div>
                </div>

                {/* Actions */}
                <div className="w-full">
                    <Observer>
                        {() => (
                            <Button
                                loading={meetingStore.sessionStore.joinState.isLoading}
                                onClick={() => meetingStore.sessionStore.joinMeeting()}
                                className="group w-full gap-2.5 rounded-xl bg-[var(--color-primary-600)] py-6 text-base font-semibold text-white shadow-lg shadow-[var(--color-primary-900)]/20 transition-all hover:bg-[var(--color-primary-500)] hover:shadow-[var(--color-primary-900)]/40 hover:scale-[1.02] active:scale-[0.98]"
                            >
                                Join Meeting
                            </Button>
                        )}
                    </Observer>
                </div>
            </div>
        </div>
    );
}
