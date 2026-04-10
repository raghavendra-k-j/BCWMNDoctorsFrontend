import { meetingNamespace } from "@/i18n/namespaces";
import { AlertCircle, CheckCircle2, Video, VideoOff } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { MeetingInfoAppBar, MeetingRefreshButton } from "../components/appbar-components";
import { MeetingButton } from "../components/button";
import { MeetingAppBarLogo, MeetingPageContent, MeetingPageRoot } from "../components/page-components";
import { useMeetingStore } from "../context";
import type { InAppMeetingStore } from "../in-app";
import { useOptionalInAppMeetingStore } from "../in-app";
import { CallPhase, MeetingViewMode } from "../models";
import { useMeetingZone } from "../zone-store";
import { PostCallContext, PostCallStore } from "./store";
import { determinePostCallState } from "./utils";

/**
 * Initializes the post-call store and sets up the root layout for the post-call screen.
 * Displays the post-call card within a standard meeting page structure with an app bar.
 */
export function PostCallView() {
    const postCallStoreRef = useRef<PostCallStore | null>(null);
    if (!postCallStoreRef.current) {
        postCallStoreRef.current = new PostCallStore();
    }
    const postCallStore = postCallStoreRef.current;
    const meetingStore = useMeetingStore();
    const { t } = useTranslation(meetingNamespace);
    const inAppStore = useOptionalInAppMeetingStore();

    return (
        <PostCallContext.Provider value={postCallStore}>
            <MeetingPageRoot>
                <MeetingInfoAppBar
                    meetingStore={meetingStore}
                    t={t}
                    inAppStore={inAppStore}
                    leading={<MeetingAppBarLogo />}
                    trailing={<MeetingRefreshButton t={t} />}
                />
                <MeetingPageContent scrollable className="px-4 sm:px-6 py-6 sm:py-8">
                    <PostCallCard />
                </MeetingPageContent>
            </MeetingPageRoot>
        </PostCallContext.Provider>
    );
}

/**
 * Handles auto-closing the in-app window when the meeting is completed.
 * Renders nothing but manages the auto-close effect.
 * Code Review: COMPLETED
 */
function AutoCloseOnCompleted({
    isCompleted,
    isInAppMode,
    inAppStore
}: {
    isCompleted: boolean;
    isInAppMode: boolean;
    inAppStore: InAppMeetingStore | null;
}) {
    useEffect(() => {
        if (isCompleted && isInAppMode && inAppStore) {
            const timeoutId = setTimeout(() => {
                inAppStore.close();
            }, 500);
            return () => clearTimeout(timeoutId);
        }
    }, [isCompleted, isInAppMode, inAppStore]);
    return null;
}

/**
 * Handles auto-closing the in-app window when doctor explicitly ends call while minimized.
 * Renders nothing but manages the auto-close effect.
 */
function AutoCloseOnExplicitDoctorEnd({
    inAppStore
}: {
    inAppStore: InAppMeetingStore | null;
}) {
    return (
        <Observer>
            {() => {
                if (inAppStore?.isExplicitDoctorClose && inAppStore?.isMinimized) {
                    inAppStore.close();
                    inAppStore.setExplicitDoctorClose(false);
                }
                return null;
            }}
        </Observer>
    );
}

/**
 * Renders the main content card for the post-call screen, including status icons and messages.
 * Handles actions like rejoining the meeting, returning home, or closing the window based on the call end reason.
 */
function PostCallCard() {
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
                const role = meetingStore.localParticipant?.role;

                const { stateKey, isError, preventRejoin, isCompleted } = determinePostCallState(apptStatus, postCallReason, role);

                return (
                    <div className="mx-auto w-full max-w-md">
                        <AutoCloseOnCompleted
                            isCompleted={isCompleted}
                            isInAppMode={isInAppMode}
                            inAppStore={inAppStore}
                        />
                        <AutoCloseOnExplicitDoctorEnd inAppStore={inAppStore} />
                        <div className="rounded-2xl overflow-hidden bg-(--meeting-surface) border border-(--meeting-border-strong)">
                            <PostCallIcon
                                isCompleted={isCompleted}
                                isError={isError}
                            />

                            <PostCallContent
                                stateKey={stateKey}
                                errorCode={postCallErrorCode}
                            />

                            <PostCallActions
                                preventRejoin={preventRejoin}
                                isInAppMode={isInAppMode}
                                onRejoin={handleRejoin}
                                onClose={handleClose}
                                onBackToHome={handleBackToHome}
                            />
                        </div>
                    </div>
                );
            }}
        </Observer>
    );
}

interface PostCallIconProps {
    isCompleted: boolean;
    isError: boolean;
}

/**
 * Displays the visual indicator for the call status (completed, error, or ended).
 * Uses color coding and different icons to convey the nature of the termination.
 */
function PostCallIcon({ isCompleted, isError }: PostCallIconProps) {
    const iconColorClass = isCompleted ? "text-emerald-400" : (isError ? "text-amber-400" : "text-slate-400");
    const bgColorClass = isCompleted ? "bg-emerald-500/20 border-emerald-500/20" : (isError ? "bg-amber-500/20 border-amber-500/20" : "bg-slate-500/20 border-slate-500/20");

    return (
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
    );
}

interface PostCallContentProps {
    stateKey: string;
    errorCode?: number | string | null;
}

/**
 * Shows the descriptive text for the post-call state, including title and description.
 * Optionally displays an error code if one was returned from the meeting backend.
 */
function PostCallContent({ stateKey, errorCode }: PostCallContentProps) {
    const { t } = useTranslation(meetingNamespace);
    
    return (
        <div className="flex flex-col items-center px-6 pb-8 gap-3">
            <h1 className="text-2xl font-bold text-(--meeting-text-strong) text-center">
                {t(`postCall.${stateKey}.title`)}
            </h1>
            <p className="text-sm text-(--meeting-text-secondary) text-center leading-relaxed max-w-xs">
                {t(`postCall.${stateKey}.description`)}
            </p>
            {errorCode && (
                <p className="text-xs font-mono text-destructive-400 mt-1">
                    Error Code: {errorCode}
                </p>
            )}
        </div>
    );
}

interface PostCallActionsProps {
    preventRejoin: boolean;
    isInAppMode: boolean;
    onRejoin: () => void;
    onClose: () => void;
    onBackToHome: () => void;
}

/**
 * Renders the available action buttons based on whether rejoining is allowed and the current view mode.
 * Provides options to rejoin, close (in-app), or return to home (full page).
 */
function PostCallActions({ preventRejoin, isInAppMode, onRejoin, onClose, onBackToHome }: PostCallActionsProps) {
    const { t } = useTranslation(meetingNamespace);

    return (
        <div className="flex flex-col gap-3 px-6 pb-8 border-t border-(--meeting-border-default) pt-6">
            {!preventRejoin && (
                <MeetingButton
                    onClick={onRejoin}
                    size="lg"
                    className="w-full font-bold"
                >
                    <Video className="size-5" />
                    {t("postCall.actions.rejoin")}
                </MeetingButton>
            )}

            {isInAppMode ? (
                <MeetingButton
                    onClick={onClose}
                    variant="secondary"
                    size="lg"
                    className="w-full"
                >
                    {t("postCall.actions.close")}
                </MeetingButton>
            ) : (
                <MeetingButton
                    onClick={onBackToHome}
                    variant="secondary"
                    size="lg"
                    className="w-full"
                >
                    {t("postCall.actions.backToHome")}
                </MeetingButton>
            )}
        </div>
    );
}