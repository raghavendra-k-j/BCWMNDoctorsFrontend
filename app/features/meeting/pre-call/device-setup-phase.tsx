import { meetingNamespace } from "@/i18n/namespaces";
import { Observer } from "mobx-react-lite";
import { MeetingPageContent } from "../components/page-components";
import { CallPreview } from "./call-preview";
import { DeviceSetupPanel } from "./device-setup-panel";
import { JoinIssuesModal } from "./join-issues-modal";
import { JoinMeetingButton } from "./shared-components";
import { usePreCallStore } from "./store";

export function DeviceSetupPhase() {
    const preCallStore = usePreCallStore();
    const { t } = preCallStore;
    return (
        <>
        <MeetingPageContent className="flex flex-col">

            {/* Main Content */}
            <div className="flex-1 overflow-y-auto meeting-scrollbar p-4 lg:p-6">
                <div className="container mx-auto min-h-full">
                    {/* 
                        Responsive Layout:
                        - sm/md (< 1024px): Single column, stacked
                        - lg (1024px+): Two columns side-by-side (7+5)
                    */}
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 h-full max-w-xl md:max-w-2xl lg:max-w-none mx-auto">
                        {/* Call Preview - Full width on mobile/tablet, 7 cols on desktop */}
                        <div className="lg:col-span-7 w-full">
                            <CallPreview />
                        </div>
                        {/* Device Setup Panel - Full width on mobile/tablet, 5 cols on desktop */}
                        <div className="lg:col-span-5 w-full">
                            <DeviceSetupPanel />
                        </div>
                    </div>
                </div>
            </div>

            {/* Footer - Visible only on small/medium screens (hidden on lg+) */}
            <div className="flex-none p-4 border-t border-(--meeting-border-default) bg-(--meeting-surface) lg:hidden">
                <Observer>
                    {() => (
                        <JoinMeetingButton
                            label={t("actions.joinNow", {ns: meetingNamespace})}
                            onClick={() => preCallStore.joinMeeting()}
                            loading={preCallStore.prepareJoinState.isLoading}
                            className="w-full"
                        />
                    )}
                </Observer>
            </div>

        </MeetingPageContent>
        <JoinIssuesModal />
        </>
    );
}

