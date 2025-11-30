import { formatDate, formatTime } from "@/core/utils/date-fmt";
import { Avatar } from "@/ui/components/avatar/avatar";
import { Button } from "@/ui/components/button";
import { cn } from "@/ui/utils/cn";
import { Calendar, Clock, Timer, Video } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useMeetingStore } from "./context";

export function PreSessionView() {
    const meetingStore = useMeetingStore();
    const meetingDetails = meetingStore.meetingDetails;

    const durationMinutes = Math.round((meetingDetails.endsAt.getTime() - meetingDetails.startsAt.getTime()) / (1000 * 60));

    return (
        <div className="meeting-root flex h-screen w-full items-center justify-center p-4">
            <div className="meeting-panel flex w-full max-w-sm flex-col items-center gap-6 rounded-3xl p-8 text-center shadow-2xl backdrop-blur-xl">

                {/* Icon */}
                <div className="relative">
                    <div className="relative flex size-16 items-center justify-center rounded-full bg-gradient-to-b from-white/10 to-white/5 ring-1 ring-white/10">
                        <Video className="size-8 text-[var(--color-primary-400)] drop-shadow-sm" />
                    </div>
                </div>

                {/* Single Info Card */}
                <div className="w-full rounded-2xl bg-white/5 ring-1 ring-white/10 overflow-hidden text-left">
                    {/* User Info Section */}
                    <div className="flex items-center gap-3 p-4 bg-white/5 border-b border-white/5">
                        <Avatar
                            id={meetingDetails.sessionId}
                            name={meetingDetails.userName}
                            sizeClass="size-10"
                            textSizeClass="text-sm"
                        />
                        <div className="flex flex-col">
                            <span className="text-xs font-medium uppercase tracking-wider text-white/40">Joining as</span>
                            <span className="text-sm font-semibold text-white">{meetingDetails.userName}</span>
                        </div>
                    </div>

                    {/* Meeting Details Section */}
                    <div className="flex flex-col gap-3 p-4">
                        {/* Date */}
                        <div className="flex items-center gap-3">
                            <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-white/5">
                                <Calendar className="size-4 text-white/60" />
                            </div>
                            <div className="flex flex-col">
                                <span className="text-[10px] font-bold uppercase tracking-wider text-white/40">Date</span>
                                <span className="text-sm font-medium text-white">{formatDate(meetingDetails.startsAt)}</span>
                            </div>
                        </div>

                        {/* Time */}
                        <div className="flex items-center gap-3">
                            <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-white/5">
                                <Clock className="size-4 text-white/60" />
                            </div>
                            <div className="flex flex-col">
                                <span className="text-[10px] font-bold uppercase tracking-wider text-white/40">Time</span>
                                <span className="text-sm font-medium text-white">
                                    {formatTime(meetingDetails.startsAt)} - {formatTime(meetingDetails.endsAt)}
                                </span>
                            </div>
                        </div>

                        {/* Duration */}
                        <div className="flex items-center gap-3">
                            <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-white/5">
                                <Timer className="size-4 text-white/60" />
                            </div>
                            <div className="flex flex-col">
                                <span className="text-[10px] font-bold uppercase tracking-wider text-white/40">Duration</span>
                                <span className="text-sm font-medium text-white">{durationMinutes} mins</span>
                            </div>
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
