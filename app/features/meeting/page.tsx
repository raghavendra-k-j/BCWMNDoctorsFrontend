import { meetingNamespace } from "@/i18n/namespaces";
import { lazy, Suspense } from "react";
import { useTranslation } from "react-i18next";
import { useParams, useSearchParams } from "react-router-dom";
import { MeetingErrorView } from "./components/error-view";
import { MeetingCenteredFallback, MeetingPageLoader } from "./components/page-components";
import { MEETING_PAGE_QUERY_PARAMS } from "./constants";
import { MeetingViewMode } from "./models";
import "./styles.css";

const MeetingView = lazy(() => import("./view"));

/**
 * Main entry point for the Meeting feature that handles URL parameters and lazy loading.
 * Extracts `meetingLink`, `participantId`, and `password` to initialize the meeting session.
 * Code Review: COMPLETED
 */
export default function MeetingPage() {
    const { t } = useTranslation([meetingNamespace]);
    const params = useParams<{ meetingLink: string }>();
    const [searchParams] = useSearchParams();
    const meetingLink = params.meetingLink;
    const autoJoin = searchParams.get(MEETING_PAGE_QUERY_PARAMS.AUTO_JOIN) === 'true' || false;
    const participantId = searchParams.get(MEETING_PAGE_QUERY_PARAMS.PARTICIPANT_ID);
    const password = searchParams.get(MEETING_PAGE_QUERY_PARAMS.PASSWORD);
    
    if (!meetingLink || !participantId || !password) {
        return (
            <MeetingCenteredFallback showAppBar>
                <MeetingErrorView 
                    message={t('meetingDetails.invalidMeetingLink.title', { ns: meetingNamespace })}
                    description={t('meetingDetails.invalidMeetingLink.description', { ns: meetingNamespace })}
                />
            </MeetingCenteredFallback>
        );
    }

    return (
        <Suspense fallback={<MeetingPageLoader message={t('meetingDetails.loader', { ns: meetingNamespace })} />}>
            <MeetingView
                meetingLink={meetingLink}
                viewMode={MeetingViewMode.PAGE}
                autoJoin={autoJoin}
                participantId={participantId}
                password={password}
            />
        </Suspense>
    );
}
