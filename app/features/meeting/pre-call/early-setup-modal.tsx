import { cn } from "@/ui/utils/cn";
import { Camera, Mic, Wifi, X } from "lucide-react";
import { MeetingButton } from "../components/button";
import { usePreCallStore } from "./store";

/**
 * EarlySetupModal - Prompts users to set up devices before meeting time
 * Styled for dark theme matching call-room
 */
export function EarlySetupModal() {
    const preCallStore = usePreCallStore();
    const { t } = preCallStore;

    const startsAt = preCallStore.meetingStore.meetingDetails.startsAt;
    const now = new Date();
    const timeUntilMeeting = startsAt.getTime() - now.getTime();
    const hoursUntil = Math.floor(timeUntilMeeting / (1000 * 60 * 60));
    const minutesUntil = Math.floor((timeUntilMeeting % (1000 * 60 * 60)) / (1000 * 60));

    const timeDisplay = hoursUntil > 0
        ? `${hoursUntil}h ${minutesUntil}m`
        : `${minutesUntil} minutes`;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
            <div className={cn(
                "relative w-full max-w-md rounded-2xl overflow-hidden",
                "bg-[var(--call-room-surface)] border border-[var(--call-room-surface-border)]",
                "shadow-[var(--call-room-shadow-lg)]"
            )}>
                {/* Close Button */}
                <button
                    onClick={() => preCallStore.dismissEarlySetupModal()}
                    className={cn(
                        "absolute top-4 right-4 p-1.5 rounded-full",
                        "text-[var(--call-room-text-secondary)] hover:text-[var(--call-room-text-default)]",
                        "hover:bg-white/10 transition-colors cursor-pointer"
                    )}
                    aria-label="Close"
                >
                    <X className="size-5" />
                </button>

                {/* Icon */}
                <div className="flex justify-center pt-8 pb-4">
                    <div className="relative">
                        <div className={cn(
                            "w-16 h-16 rounded-full flex items-center justify-center",
                            "bg-[var(--color-primary-500)]/20 border-2 border-[var(--color-primary-500)]/40"
                        )}>
                            <Camera className="size-8 text-[var(--color-primary-400)]" />
                        </div>
                        {/* Decorative elements */}
                        <div className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-green-500/20 border border-green-500/40 flex items-center justify-center">
                            <Mic className="size-3 text-green-400" />
                        </div>
                        <div className="absolute -bottom-1 -left-1 w-5 h-5 rounded-full bg-blue-500/20 border border-blue-500/40 flex items-center justify-center">
                            <Wifi className="size-3 text-blue-400" />
                        </div>
                    </div>
                </div>

                {/* Content */}
                <div className="px-6 pb-4 text-center">
                    <h2 className="text-xl font-bold text-[var(--call-room-text-default)] mb-2">
                        {t("early_setup_title")}
                    </h2>
                    <p className="text-sm text-[var(--call-room-text-secondary)] mb-4">
                        {t("early_setup_time_message", { time: timeDisplay })}
                    </p>
                    <p className="text-sm text-[var(--call-room-text-tertiary)]">
                        {t("early_setup_description")}
                    </p>
                </div>

                {/* Checklist */}
                <div className="px-6 pb-4">
                    <div className={cn(
                        "rounded-xl p-4 space-y-3",
                        "bg-white/5 border border-white/10"
                    )}>
                        <ChecklistItem icon={Camera} text={t("early_setup_item_camera")} />
                        <ChecklistItem icon={Mic} text={t("early_setup_item_mic")} />
                        <ChecklistItem icon={Wifi} text={t("early_setup_item_network")} />
                    </div>
                </div>

                {/* Actions */}
                <div className="px-6 pb-6 flex flex-col sm:flex-row gap-3">
                    <MeetingButton
                        variant="outline"
                        size="lg"
                        onClick={() => preCallStore.dismissEarlySetupModal()}
                        className="flex-1"
                    >
                        {t("maybe_later_btn")}
                    </MeetingButton>
                    <MeetingButton
                        size="lg"
                        onClick={() => preCallStore.acceptEarlySetup()}
                        className="flex-1"
                    >
                        {t("setup_now_btn")}
                    </MeetingButton>
                </div>
            </div>
        </div>
    );
}

function ChecklistItem({ icon: Icon, text }: { icon: React.ComponentType<{ className?: string }>; text: string }) {
    return (
        <div className="flex items-center gap-3">
            <div className="w-6 h-6 rounded-full bg-[var(--color-primary-500)]/20 flex items-center justify-center">
                <Icon className="size-3.5 text-[var(--color-primary-400)]" />
            </div>
            <span className="text-sm text-[var(--call-room-text-default)]">{text}</span>
        </div>
    );
}
