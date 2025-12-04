import { lazy, Suspense } from "react";
import { useParams } from "react-router";
import { MeetingPageAppBar, MeetingPageRoot } from "./components/page-components";

const MeetingView = lazy(() => import("./view"));

export default function MeetingPage() {
    const params = useParams<{ meetingLink: string }>();
    const meetingLink = params.meetingLink;
    if (!meetingLink) {
        throw new Error('Meeting link not found');
    }
    return (<Suspense fallback={<MeetingPageFallback />}>
        <MeetingView meetingLink={meetingLink} />
    </Suspense>);
}

function MeetingPageFallback() {
    return (<MeetingPageRoot>
        <MeetingPageAppBar />
    </MeetingPageRoot>);
}