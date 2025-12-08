import { lazy, Suspense } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import { MeetingPageLoader } from "./components/page-components";
import { MeetingViewMode } from "./models";
import "./styles.css";
import { useTranslation } from "react-i18next";
import { meetingNamespace } from "@/i18n/namespaces";

const MeetingView = lazy(() => import("./view"));

export default function MeetingPage() {
    const { t } = useTranslation([meetingNamespace]);
    const params = useParams<{ meetingLink: string }>();
    const [searchParams] = useSearchParams();

    const meetingLink = params.meetingLink;
    const autoJoin = searchParams.get('auto_join') === 'true' || false;

    if (!meetingLink) {
        throw new Error('Meeting link not found');
    }

    return (
        <Suspense fallback={<MeetingPageLoader message={t('meetingDetails.loader', { ns: meetingNamespace })} />}>
            <MeetingView
                meetingLink={meetingLink}
                viewMode={MeetingViewMode.PAGE}
                autoJoin={autoJoin}
            />
        </Suspense>
    );
}
