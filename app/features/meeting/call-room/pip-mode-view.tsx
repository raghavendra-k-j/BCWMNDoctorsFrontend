import { meetingNamespace } from "@/i18n/namespaces";
import { PictureInPicture2 } from "lucide-react";
import { useTranslation } from "react-i18next";
import { MeetingButton } from "../components/button";
import { MeetingCenteredFallback } from "../components/page-components";
import { useCallRoomStore } from "./store";

/**
 * View displayed in the main window when the meeting is in Picture-in-Picture (PiP) mode.
 * Shows a placeholder message and a button to exit PiP mode (restore to main window).
 */
export function CallRoomPipModeView() {
    const { t } = useTranslation([meetingNamespace]);
    const callRoomStore = useCallRoomStore();

    return (
        <MeetingCenteredFallback innerClassName="gap-8 text-center animate-fade-in">
            {/* Icon Container with subtle glow */}
            <div className="relative group">
                <div className="absolute inset-0 bg-primary-500/20 blur-xl rounded-full group-hover:bg-primary-500/30 transition-all duration-500" />
                <div className="relative size-24 rounded-full bg-(--meeting-elevated) border border-(--meeting-elevated-border) flex items-center justify-center shadow-2xl">
                    <PictureInPicture2
                        className="size-10 text-primary-400"
                        strokeWidth={1.5}
                        aria-hidden
                    />
                </div>
            </div>

            <div className="flex flex-col gap-3 max-w-md px-4">
                <h2 className="text-2xl font-semibold text-(--meeting-text-strong) tracking-tight">
                    {t("pip.title")}
                </h2>
                <p className="text-(--meeting-text-secondary) text-base leading-relaxed">
                    {t("pip.description")}
                </p>
            </div>

            <MeetingButton
                size="lg"
                className="min-w-[160px] shadow-lg shadow-primary-500/10"
                onClick={() => callRoomStore.miniPlayerStore.togglePip()}
            >
                {t("pip.exitBtn")}
            </MeetingButton>
        </MeetingCenteredFallback>
    );
}
