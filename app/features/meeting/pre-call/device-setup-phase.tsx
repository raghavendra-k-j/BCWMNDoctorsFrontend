import { meetingNamespace } from "@/i18n/namespaces";
import { Observer } from "mobx-react-lite";
import { MeetingPageContent } from "../components/page-components";
import { CallPreview } from "./call-preview";
import { DeviceSetupPanel } from "./device-setup-panel";
import { JoinIssuesModal } from "./join-issues-modal";
import { JoinErrorDisplay, JoinMeetingButton } from "./shared-components";
import { usePreCallStore } from "./store";

export function DeviceSetupPhase() {
    const preCallStore = usePreCallStore();
    const { t } = preCallStore;
    return (
        <>
        <MeetingPageContent className="flex flex-col">

            {/* Main Content */}
            <div className="flex-1 overflow-y-auto meeting-scrollbar p-4 @5xl:p-6">
                <div className="h-full flex items-start justify-center">
                    {/* 
                        Responsive Layout (Container Query Breakpoints):
                        - Below @5xl (<1024px): Single column, stacked, max-width constrained
                        - @5xl (1024px+): Two columns side-by-side, centered with max-width
                    */}
                    <div className="grid grid-cols-1 @5xl:grid-cols-2 gap-4 @5xl:gap-6 w-full max-w-md @3xl:max-w-xl @5xl:max-w-5xl">
                        {/* Call Preview */}
                        <div className="w-full">
                            <CallPreview />
                        </div>
                        {/* Device Setup Panel */}
                        <div className="w-full">
                            <DeviceSetupPanel />
                        </div>
                    </div>
                </div>
            </div>

            {/* Footer - Visible only on smaller screens (hidden on @5xl+) */}
            <div className="flex-none p-4 border-t border-(--meeting-border-default) bg-(--meeting-surface) @5xl:hidden">
                <Observer>
                    {() => {
                        const hasError = preCallStore.joinState.isError;
                        const canJoin = preCallStore.canJoinMeeting;
                        return (
                            <>
                                {hasError && !canJoin && (
                                    <JoinErrorDisplay error={preCallStore.joinState.error} />
                                )}
                                <JoinMeetingButton
                                    label={t("actions.joinNow", {ns: meetingNamespace})}
                                    onClick={() => preCallStore.joinMeeting()}
                                    loading={preCallStore.joinState.isLoading}
                                    glowing={!preCallStore.networkQualityStore.isSpeedTestRunning}
                                    className="w-full"
                                />
                            </>
                        );
                    }}
                </Observer>
            </div>

        </MeetingPageContent>
        <JoinIssuesModal />
        </>
    );
}
