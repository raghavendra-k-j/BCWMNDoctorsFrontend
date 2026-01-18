import { meetingNamespace } from "@/i18n/namespaces";
import { AlertCircle, CheckCircle2, Video, VideoOff } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useRef } from "react";
import { useTranslation } from "react-i18next";
import { MeetingButton } from "../components/button";
import { MeetingAppBarLogo, MeetingBaseAppBar, MeetingPageContent, MeetingPageRoot } from "../components/page-components";
import { useMeetingStore } from "../context";
import { useOptionalInAppMeetingStore } from "../in-app";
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
    const inAppStore = useOptionalInAppMeetingStore();

    const handleRejoin = () => {
        meetingZone.callPhase = CallPhase.PRE_CALL;
    };

    const handleBackToHome = () => {
        window.location.href = "/";
    };

    const handleClose = () => {
        // Close the in-app meeting window directly via the store
        if (inAppStore) {
            inAppStore.close();
        }
    };

    return (
        <Observer>
            {() => {
                const { apptStatus } = meetingStore.meetingDetails;
                const isInAppMode = meetingStore.viewMode === MeetingViewMode.IN_APP;
                const { postCallReason, postCallErrorCode } = meetingZone;

                // Determine effective state
                let stateKey = "ended";
                let isError = false;
                let preventRejoin = false;

                if (apptStatus.isCompleted || postCallReason === "meeting_completed") {
                    stateKey = "completed";
                    preventRejoin = true;
                } else if (postCallReason === "ended_by_host") {
                    stateKey = "hostEnded";
                    preventRejoin = true;
                } else if (postCallReason === "kicked_by_host") {
                    stateKey = "kicked";
                    preventRejoin = true;
                    isError = true;
                } else if (postCallReason === "joined_another_session") {
                    stateKey = "joinedAnotherSession";
                    preventRejoin = true;
                    isError = true;
                } else if (postCallReason === "no_participants") {
                    stateKey = "noParticipants";
                    preventRejoin = false; // Allow rejoin in case others join later
                } else if (postCallReason === "connection_failed") {
                    stateKey = "connectionFailed";
                    isError = true;
                // Default is "ended" (user left)
                }

                const isCompleted = stateKey === "completed";
                const iconColorClass = isCompleted ? "text-emerald-400" : (isError ? "text-amber-400" : "text-slate-400");
                const bgColorClass = isCompleted ? "bg-emerald-500/20 border-emerald-500/20" : (isError ? "bg-amber-500/20 border-amber-500/20" : "bg-slate-500/20 border-slate-500/20");

                return (
                    <div className="mx-auto w-full max-w-md">
                        <div className="rounded-2xl overflow-hidden bg-(--meeting-surface) border border-(--meeting-border-strong)">
                            
                            {/* Status Icon Section */}
                            <div className="flex flex-col items-center pt-10 pb-6 px-6">
                                <div className={`size-20 rounded-full border-2 flex items-center justify-center ${bgColorClass}`}>
                                    {isCompleted ? (
                                        <CheckCircle2 className={`size-10 ${iconColorClass}`} />
                                    ) : isError ? (
                                        <AlertCircle className={`size-10 ${iconColorClass}`} />
                                    ) : (
                                        <VideoOff className={`size-10 ${iconColorClass}`} />
                                    )}
                                </div>
                            </div>

                            {/* Content Section */}
                            <div className="flex flex-col items-center px-6 pb-8 gap-3">
                                <h1 className="text-2xl font-bold text-(--meeting-text-strong) text-center">
                                    {t(`postCall.${stateKey}.title`)}
                                </h1>
                                <p className="text-sm text-(--meeting-text-secondary) text-center leading-relaxed max-w-xs">
                                    {t(`postCall.${stateKey}.description`)}
                                </p>
                                {postCallErrorCode && (
                                    <p className="text-xs font-mono text-destructive-400 mt-1">
                                        Error Code: {postCallErrorCode}
                                    </p>
                                )}
                            </div>

                            {/* Action Buttons */}
                            <div className="flex flex-col gap-3 px-6 pb-8 border-t border-(--meeting-border-default) pt-6">
                                {/* Rejoin button - only when allowed */}
                                {!preventRejoin && (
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
            }}
        </Observer>
    );
}