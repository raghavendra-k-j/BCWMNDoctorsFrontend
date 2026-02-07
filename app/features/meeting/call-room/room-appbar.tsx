import { formatHashedId } from "@/domain/common/utils/format-hashed-id";
import { BrandLogo } from "@/features/shared/components/branding/brand-logo";
import { cn } from "@/ui/utils/cn";
import { Clock, Info } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useEffect, useState } from "react";
import { MeetingAction } from "../components/action-button";
import { formatApptTime } from "../ui-utils";
import { OpenedCallPanel } from "./models";
import { useCallRoomStore } from "./store";


export function CallRoomAppBar({ className }: { className?: string }) {
    const callRoomStore = useCallRoomStore();
    const { t } = callRoomStore;
    const { meetingDetails } = callRoomStore;

    return (
        <header className={cn(
            `meeting-appbar-bg 
            flex items-center justify-between shrink-0 gap-6
            border-b border-(--meeting-appbar-border)
            px-4 @sm:px-6 py-2 h-14`,
            className
        )}>

            <div className="flex items-center gap-6 shrink-0">
                <BrandLogo
                    imageClassName="h-10"
                    showImage={true}
                    hideText={true}
                    inverted={false}
                />

                <div className="hidden @md:block h-10 w-px bg-(--meeting-appbar-border)" />

                <div className="hidden @md:flex flex-col gap-1">
                    <div className="text-xs uppercase tracking-wider text-(--meeting-text-secondary) font-semibold">
                        {t("labels.apptId")}
                    </div>
                    <div className="text-sm font-bold text-(--meeting-text-default) leading-none font-mono">
                        {formatHashedId(meetingDetails.apptId)}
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
    const { endsAt } = callRoomStore.meetingDetails;
    
    const [currentTime, setCurrentTime] = useState(() => new Date());

    useEffect(() => {
        const interval = setInterval(() => {
            setCurrentTime(new Date());
        }, 1000);
        return () => clearInterval(interval);
    }, []);

    const isExpired = currentTime > endsAt;
    const formattedTime = formatApptTime(currentTime);

    // Styling based on whether appointment time has expired
    const containerStyle = isExpired
        ? "bg-gradient-to-r from-rose-500/20 to-red-500/20 border border-rose-500/40 shadow-md"
        : "bg-slate-800/90 border border-slate-700/50 shadow-sm backdrop-blur-sm";
    const badgeStyle = isExpired ? "bg-rose-500/30" : "bg-slate-700";
    const iconStyle = isExpired ? "text-rose-400" : "text-slate-400";
    const textStyle = isExpired ? "text-rose-300" : "text-slate-200";

    return (
        <div className={cn(
            "flex items-center gap-1.5 rounded-full transition-all duration-300",
            containerStyle
        )}>
            <span className={cn(
                "flex items-center justify-center size-7 ml-0.5 my-0.5 rounded-full transition-colors duration-300",
                badgeStyle
            )}>
                <Clock className={cn("size-3.5", iconStyle)} />
            </span>
            <span className={cn(
                "font-semibold tabular-nums min-w-[5ch] py-1.5 pr-3",
                textStyle
            )}>
                {formattedTime}
            </span>
        </div>
    );
}


