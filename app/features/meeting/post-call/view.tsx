import { CheckCircle2, Home, Video, VideoOff } from "lucide-react";
import { useRef } from "react";
import { useTranslation } from "react-i18next";
import { MeetingButton } from "../components/button";
import { MeetingPageAppBar, MeetingPageRoot, MeetingScrollablePageContent } from "../components/page-components";
import { useMeetingStore } from "../context";
import { CallPhase } from "../models";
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
                <MeetingPageAppBar />
                <MeetingScrollablePageContent className="flex flex-col">
                    <PostCallMessage />
                </MeetingScrollablePageContent>
            </MeetingPageRoot>
        </PostCallContext.Provider>
    );
}

function PostCallMessage() {
    const { t } = useTranslation("meeting");
    const meetingStore = useMeetingStore();
    const meetingZone = useMeetingZone();
    const { apptStatus } = meetingStore.meetingDetails;

    const isCompleted = apptStatus.isCompleted;

    const handleRejoin = () => {
        // Go back to pre-call phase to rejoin
        meetingZone.callPhase = CallPhase.PRE_CALL;
    };

    const handleBackToHome = () => {
        // Navigate to home/root
        window.location.href = "/";
    };

    return (
        <div className="flex flex-col justify-center items-center my-auto mx-auto px-4 sm:px-6 py-6 lg:py-16">
            {/* Clean card matching pre-call style */}
            <div className="bg-surface rounded-2xl border border-default shadow lg:shadow-lg overflow-hidden max-w-sm w-full">
                {/* Icon Section */}
                <div className="flex flex-col items-center pt-10 pb-6 px-6">
                    {isCompleted ? (
                        <div className="size-16 rounded-full border-2 border-success-200 bg-success-50 flex items-center justify-center">
                            <CheckCircle2 className="size-8 text-success-600" />
                        </div>
                    ) : (
                        <div className="size-16 rounded-full border-2 border-primary-200 bg-primary-50 flex items-center justify-center">
                            <VideoOff className="size-8 text-primary-600" />
                        </div>
                    )}
                </div>

                {/* Content Section */}
                <div className="flex flex-col items-center px-6 pb-6 gap-2">
                    <h1 className="text-xl font-bold text-default text-center">
                        {isCompleted
                            ? t("post_call_completed_title")
                            : t("post_call_session_ended_title")}
                    </h1>
                    <p className="text-sm text-secondary text-center leading-relaxed">
                        {isCompleted
                            ? t("post_call_completed_description")
                            : t("post_call_session_ended_description")}
                    </p>
                </div>

                {/* Action Buttons */}
                <div className="flex flex-col gap-3 px-6 pb-8 border-t border-default pt-6">
                    {/* Rejoin button - only shown when session is not completed */}
                    {!isCompleted && (
                        <MeetingButton
                            onClick={handleRejoin}
                            size="lg"
                            className="w-full font-bold"
                        >
                            <Video className="size-5" />
                            {t("post_call_rejoin_btn")}
                        </MeetingButton>
                    )}

                    {/* Back to Home button */}
                    <MeetingButton
                        onClick={handleBackToHome}
                        variant={isCompleted ? "default" : "outline"}
                        size="lg"
                        className="w-full"
                    >
                        <Home className="size-5" />
                        {t("post_call_back_to_home_btn")}
                    </MeetingButton>
                </div>
            </div>
        </div>
    );
}