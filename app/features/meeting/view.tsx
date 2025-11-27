import { Spinner } from "@/ui/components/spinner";
import { lazy, Suspense } from "react";
import "./styles.css";

/* 
Wrapper view to hold the meeting view with lazy loading.
This helps to avoid SSR issues.
*/

const MeetingView = lazy(() => import('./meeting-view'));

export default function MeetingPage() {
    return (
        <Suspense fallback={<Spinner />}>
            <MeetingView />
        </Suspense>
    );
}