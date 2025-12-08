import { meetingNamespace } from "@/i18n/namespaces";
import { CheckCircle2, Home, Video, VideoOff, X } from "lucide-react";
import { useRef } from "react";
import { useTranslation } from "react-i18next";
import { MeetingButton } from "../components/button";
import { MeetingAppBarLogo, MeetingBaseAppBar, MeetingPageContent, MeetingPageRoot } from "../components/page-components";
import { useMeetingStore } from "../context";
import { CallPhase, MeetingViewMode } from "../models";
import { useMeetingZone } from "../zone-store";
import { PostCallContext, PostCallStore } from "./store";

export function PostCallView() {
    const postCallStoreRef = useRef<PostCallStore | null>(null);
    if (!postCallStoreRef.current) {
        postCallStoreRef.current = new PostCallStore();
    }
    const postCallStore = postCallStoreRef.current;

    return (
        <PostCallContext.Provider value={postCallStore}>
            <MeetingPageRoot>
                <MeetingBaseAppBar leading={<MeetingAppBarLogo />} />
                <MeetingPageContent scrollable className="px-4 sm:px-6 py-6 sm:py-8">
                    <PostCallCard />
                </MeetingPageContent>
            </MeetingPageRoot>
        </PostCallContext.Provider>
    );
}

function PostCallCard() {
    const { t } = useTranslation(meetingNamespace);
    const meetingStore = useMeetingStore();
    const meetingZone = useMeetingZone();
    const { apptStatus } = meetingStore.meetingDetails;

    const isCompleted = apptStatus.isCompleted;
    const isInAppMode = meetingStore.viewMode === MeetingViewMode.IN_APP;

    const handleRejoin = () => {
        meetingZone.callPhase = CallPhase.PRE_CALL;
    };

    const handleBackToHome = () => {
        window.location.href = "/";
    };

    const handleClose = () => {
        // Close the in-app meeting window by dispatching a custom event
        window.dispatchEvent(new CustomEvent('meeting:close'));
    };

    return (
        <div className="mx-auto w-full max-w-md">
            <div className="rounded-2xl overflow-hidden bg-(--meeting-surface) border border-(--meeting-border-strong)">
                
                {/* Status Icon Section */}
                <div className="flex flex-col items-center pt-10 pb-6 px-6">
                    {isCompleted ? (
                        <div className="size-20 rounded-full bg-emerald-500/20 border-2 border-emerald-500/20 flex items-center justify-center">
                            <CheckCircle2 className="size-10 text-emerald-400" />
                        </div>
                    ) : (
                        <div className="size-20 rounded-full bg-red-500/20 border-2 border-red-500/20 flex items-center justify-center">
                            <VideoOff className="size-10 text-red-400" />
                        </div>
                    )}
                </div>

                {/* Content Section */}
                <div className="flex flex-col items-center px-6 pb-8 gap-3">
                    <h1 className="text-2xl font-bold text-(--meeting-text-strong) text-center">
                        {isCompleted
                            ? t("postCall.completed.title")
                            : t("postCall.ended.title")}
                    </h1>
                    <p className="text-sm text-(--meeting-text-secondary) text-center leading-relaxed max-w-xs">
                        {isCompleted
                            ? t("postCall.completed.description")
                            : t("postCall.ended.description")}
                    </p>
                </div>

                {/* Action Buttons */}
                <div className="flex flex-col gap-3 px-6 pb-8 border-t border-(--meeting-border-default) pt-6">
                    {/* Rejoin button - only when session is not completed */}
                    {!isCompleted && (
                        <MeetingButton
                            onClick={handleRejoin}
                            size="lg"
                            className="w-full font-bold"
                        >
                            <Video className="size-5" />
                            {t("postCall.actions.rejoin")}
                        </MeetingButton>
                    )}

                    {/* In-App Mode: Show Close button */}
                    {isInAppMode ? (
                        <MeetingButton
                            onClick={handleClose}
                            variant="secondary"
                            size="lg"
                            className="w-full"
                        >
                            {t("postCall.actions.close")}
                        </MeetingButton>
                    ) : (
                        /* Page Mode: Show Back to Home button */
                        <MeetingButton
                            onClick={handleBackToHome}
                            variant="secondary"
                            size="lg"
                            className="w-full"
                        >
                            {t("postCall.actions.backToHome")}
                        </MeetingButton>
                    )}
                </div>
            </div>
        </div>
    );
}