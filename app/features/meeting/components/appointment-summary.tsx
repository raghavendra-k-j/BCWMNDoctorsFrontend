import { Button } from "@/ui/components/button";
import { Calendar, Clock, User } from "lucide-react";

interface AppointmentSummaryProps {
    meetingDetails: {
        userName: string;
        startsAt: Date;
        endsAt: Date;
    };
    onJoinMeeting: () => void;
    isJoining: boolean;
}

export function AppointmentSummary({
    meetingDetails,
    onJoinMeeting,
    isJoining
}: AppointmentSummaryProps) {
    const durationMinutes = Math.round(
        (meetingDetails.endsAt.getTime() - meetingDetails.startsAt.getTime()) / (1000 * 60)
    );

    const formatTime = (date: Date) => {
        return date.toLocaleTimeString('en-US', {
            hour: 'numeric',
            minute: '2-digit',
            hour12: true
        });
    };

    const formatDate = (date: Date) => {
        return date.toLocaleDateString('en-US', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    };

    return (
        <div className="w-full max-w-md mx-auto lg:mx-0 lg:max-w-none">
            <div className="mb-6">
                <h2 className="text-2xl lg:text-3xl font-bold text-white mb-1">Ready to Join</h2>
                <p className="text-sm text-white/60">Your appointment details</p>
            </div>

            <div className="space-y-4 mb-6">
                <div className="bg-white/5 rounded-xl p-4 border border-white/10">
                    <div className="flex items-center gap-3 mb-3">
                        <div className="w-10 h-10 rounded-full bg-primary-500/20 flex items-center justify-center">
                            <User className="w-5 h-5 text-primary-400" />
                        </div>
                        <div>
                            <div className="text-xs text-white/60">Participant</div>
                            <div className="text-sm font-medium text-white">{meetingDetails.userName}</div>
                        </div>
                    </div>

                    <div className="flex items-center gap-3 mb-3">
                        <div className="w-10 h-10 rounded-full bg-primary-500/20 flex items-center justify-center">
                            <Calendar className="w-5 h-5 text-primary-400" />
                        </div>
                        <div>
                            <div className="text-xs text-white/60">Date</div>
                            <div className="text-sm font-medium text-white">{formatDate(meetingDetails.startsAt)}</div>
                        </div>
                    </div>

                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-primary-500/20 flex items-center justify-center">
                            <Clock className="w-5 h-5 text-primary-400" />
                        </div>
                        <div>
                            <div className="text-xs text-white/60">Time</div>
                            <div className="text-sm font-medium text-white">
                                {formatTime(meetingDetails.startsAt)} - {formatTime(meetingDetails.endsAt)}
                                <span className="text-white/60 ml-2">({durationMinutes} min)</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <Button
                onClick={onJoinMeeting}
                disabled={isJoining}
                className="w-full py-5 text-base font-semibold bg-primary-600 hover:bg-primary-500 text-white rounded-xl shadow-lg shadow-primary-500/20"
            >
                {isJoining ? "Joining..." : "Join Meeting Now"}
            </Button>
        </div>
    );
}
