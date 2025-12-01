import { formatDate, formatTime } from "@/core/utils/date-fmt";
import { Avatar } from "@/ui/components/avatar/avatar";
import { Button } from "@/ui/components/button";
import { Calendar, CheckCircle2, Clock, Timer, Video } from "lucide-react";

interface AppointmentDetailsViewProps {
    meetingDetails: any;
    durationMinutes: number;
    testStatus: 'not_started' | 'completed';
    onStartCheck: () => void;
    onRerunCheck: () => void;
    onJoinMeeting: () => void;
    isJoining: boolean;
}

export function AppointmentDetailsView({
    meetingDetails,
    durationMinutes,
    testStatus,
    onStartCheck,
    onRerunCheck,
    onJoinMeeting,
    isJoining
}: AppointmentDetailsViewProps) {
    return (
        <div className="meeting-panel rounded-3xl p-8 w-full max-w-md mx-auto">
            {/* Icon */}
            <div className="flex justify-center mb-6">
                <div className="relative flex size-16 items-center justify-center rounded-full bg-gradient-to-b from-white/10 to-white/5 ring-1 ring-white/10">
                    <Video className="size-8 text-[var(--color-primary-400)]" />
                </div>
            </div>

            {/* User Info */}
            <div className="flex items-center gap-3 mb-6 p-4 bg-white/5 rounded-2xl border border-white/10">
                <Avatar
                    id={meetingDetails.sessionId}
                    name={meetingDetails.userName}
                    sizeClass="size-12"
                    textSizeClass="text-sm"
                />
                <div className="flex flex-col">
                    <span className="text-xs font-medium uppercase tracking-wider text-white/40">Joining as</span>
                    <span className="text-base font-semibold text-white">{meetingDetails.userName}</span>
                </div>
            </div>

            {/* Meeting Details */}
            <div className="space-y-3 mb-6">
                <div className="flex items-center gap-3">
                    <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-white/5">
                        <Calendar className="size-5 text-white/60" />
                    </div>
                    <div className="flex flex-col">
                        <span className="text-xs font-medium text-white/40">Date</span>
                        <span className="text-sm font-semibold text-white">{formatDate(meetingDetails.startsAt)}</span>
                    </div>
                </div>

                <div className="flex items-center gap-3">
                    <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-white/5">
                        <Clock className="size-5 text-white/60" />
                    </div>
                    <div className="flex flex-col">
                        <span className="text-xs font-medium text-white/40">Time</span>
                        <span className="text-sm font-semibold text-white">
                            {formatTime(meetingDetails.startsAt)} - {formatTime(meetingDetails.endsAt)}
                        </span>
                    </div>
                </div>

                <div className="flex items-center gap-3">
                    <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-white/5">
                        <Timer className="size-5 text-white/60" />
                    </div>
                    <div className="flex flex-col">
                        <span className="text-xs font-medium text-white/40">Duration</span>
                        <span className="text-sm font-semibold text-white">{durationMinutes} mins</span>
                    </div>
                </div>
            </div>

            {/* Status Badge */}
            {testStatus === 'completed' && (
                <div className="flex items-center justify-center gap-2 p-3 bg-green-500/10 border border-green-500/20 rounded-xl text-green-400 text-sm font-medium mb-6">
                    <CheckCircle2 className="w-5 h-5" />
                    <span>System checks completed</span>
                </div>
            )}

            {/* Actions */}
            <div className="space-y-3">
                {testStatus === 'not_started' && (
                    <Button
                        onClick={onStartCheck}
                        className="w-full py-6 text-base font-semibold bg-[var(--color-primary-600)] hover:bg-[var(--color-primary-500)] text-white rounded-xl shadow-lg transition-all hover:scale-[1.02] active:scale-[0.98]"
                    >
                        Start System Check
                    </Button>
                )}

                {testStatus === 'completed' && (
                    <>
                        <Button
                            onClick={onJoinMeeting}
                            loading={isJoining}
                            className="w-full py-6 text-base font-semibold bg-[var(--color-primary-600)] hover:bg-[var(--color-primary-500)] text-white rounded-xl shadow-lg transition-all hover:scale-[1.02] active:scale-[0.98]"
                        >
                            Join Meeting
                        </Button>
                        <Button
                            onClick={onRerunCheck}
                            className="w-full py-3 text-sm font-medium bg-zinc-800 hover:bg-zinc-700 text-white rounded-xl transition-colors shadow-sm"
                        >
                            Re-run System Check
                        </Button>
                    </>
                )}
            </div>
        </div>
    );
}
