import { lazy, Suspense } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import { MeetingPageAppBar, MeetingPageRoot } from "./components/page-components";
import { MeetingViewMode } from "./models";
import "./styles.css";

const MeetingView = lazy(() => import("./view"));

export default function MeetingPage() {
    const params = useParams<{ meetingLink: string }>();
    const [searchParams] = useSearchParams();
    
    const meetingLink = params.meetingLink;
    const autoJoin = searchParams.get('auto_join') === 'true' || false;
    
    if (!meetingLink) {
        throw new Error('Meeting link not found');
    }
    
    return (
        <Suspense fallback={
            <MeetingPageRoot>
                <MeetingPageAppBar />
            </MeetingPageRoot>
        }>
            <MeetingView
                meetingLink={meetingLink}
                viewMode={MeetingViewMode.PAGE}
                autoJoin={autoJoin}
            />
        </Suspense>
    );
}
