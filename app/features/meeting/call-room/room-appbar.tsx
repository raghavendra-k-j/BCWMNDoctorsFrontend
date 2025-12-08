import { BrandLogo } from "@/features/shared/components/branding/brand-logo";
import { formatApptId } from "@/features/shared/utils/appt-formatter";
import { TooltipView } from "@/ui/components/tooltip";
import { cn } from "@/ui/utils/cn";
import { Clock, Info } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { MeetingAction } from "../components/action-button";
import { useMeetingStore } from "../context";
import { MeetingViewMode } from "../models";
import { OpenedCallPanel } from "./models";
import { useCallRoomStore } from "./store";


export function CallRoomAppBar({ className }: { className?: string }) {
    const callRoomStore = useCallRoomStore();
    const meetingStore = useMeetingStore();
    const { t } = callRoomStore;
    const { meetingDetails } = callRoomStore;
    const isInAppMode = meetingStore.viewMode === MeetingViewMode.IN_APP;

    return (
        <header className={cn(
            `meeting-appbar-bg 
            flex items-center justify-between shrink-0 gap-6
            border-b border-(--meeting-appbar-border)
            px-4 @sm:px-6 py-2 h-14`,
            isInAppMode && "floating-window-drag-handle cursor-move",
            className
        )}>

            <div className="flex items-center gap-6 shrink-0">
                <BrandLogo
                    imageClassName="h-10"
                    showImage={true}
                    hideText={true}
                    whiteLogo={false}
                />

                <div className="hidden @md:block h-10 w-px bg-(--meeting-appbar-border)" />

                <div className="hidden @md:flex flex-col gap-1">
                    <div className="text-xs uppercase tracking-wider text-(--meeting-text-secondary) font-semibold">
                        {t("labels.apptId")}
                    </div>
                    <div className="text-sm font-bold text-(--meeting-text-default) leading-none font-mono">
                        {formatApptId(meetingDetails.apptId)}
                    </div>
                </div>
            </div>

            <div className="flex gap-4 items-center">

                <Observer>
                    {() => (<MeetingAction
                        icon={Info}
                        label={t("labels.meetingInfo")}
                        onClick={() => callRoomStore.togglePanel(OpenedCallPanel.INFO)}
                        size="sm"
                        variant={callRoomStore.openedPanel === OpenedCallPanel.INFO ? "default-active" : "default"}
                    />)}
                </Observer>

                <MeetingTimer />
            </div>
        </header>
    );
}

function MeetingTimer() {
    const callRoomStore = useCallRoomStore();

    return (
        <Observer>
            {() => {
                let {
                    timerState,
                    formattedRemainingTime,
                    t
                } = callRoomStore;

                const TIMER_STYLES = {
                    expired: {
                        container: "bg-gradient-to-r from-rose-100 to-red-100 border border-rose-300/60 shadow-md",
                        badge: "bg-rose-200/80",
                        icon: "text-rose-700",
                        text: "text-rose-700",
                    },
                    warning: {
                        container: "bg-gradient-to-r from-amber-100 to-orange-100 border border-amber-300/60 shadow-md",
                        badge: "bg-amber-200/80",
                        icon: "text-amber-700",
                        text: "text-amber-700",
                    },
                    normal: {
                        container: "bg-slate-800/90 border border-slate-700/50 shadow-sm backdrop-blur-sm",
                        badge: "bg-slate-700",
                        icon: "text-slate-400",
                        text: "text-slate-200",
                    }
                };

                const currentStyle = TIMER_STYLES[timerState];

                const TimerContent = (
                    <div className={cn(
                        "flex items-center gap-1.5 rounded-full transition-all duration-300 cursor-help",
                        currentStyle.container
                    )}>

                        <span className={cn(
                            "flex items-center justify-center size-7 ml-0.5 my-0.5 rounded-full transition-colors duration-300",
                            currentStyle.badge
                        )}>
                            <Clock className={cn(
                                "size-3.5 transition-colors duration-300",
                                currentStyle.icon
                            )} />
                        </span>
                        <span className={cn(
                            "font-semibold tabular-nums min-w-[5ch] py-1.5 transition-colors duration-300",
                            currentStyle.text,
                            "pr-3"
                        )}>
                            {formattedRemainingTime}
                        </span>
                    </div>
                );

                const tooltipText = t('labels.timerTooltip');

                return (
                    <TooltipView
                        trigger={TimerContent}
                        content={tooltipText}
                        contentProps={{ side: "bottom", sideOffset: 8 }}
                    />
                );
            }}
        </Observer>
    );
}


