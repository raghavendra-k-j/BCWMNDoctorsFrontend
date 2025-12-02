import { Spinner } from "@/ui/components/spinner";
import { lazy, Suspense } from "react";
import { useParams } from "react-router";
import "./meeting-styles.css";
import "./styles.css";

/* 
Wrapper view to hold the meeting view with lazy loading.
This helps to avoid SSR issues.
*/

const MeetingView = lazy(() => import('./meeting-view'));

export default function MeetingPage() {
    const params = useParams<{ meetingLink: string }>();
    const meetingLink = params.meetingLink;
    if (!meetingLink) {
        throw new Error('Meeting link not found');
    }
    return (
        <Suspense fallback={<Spinner />}>
            <MeetingView meetingLink={meetingLink} />
        </Suspense>
    );
}