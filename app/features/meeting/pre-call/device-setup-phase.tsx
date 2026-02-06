import { meetingNamespace } from "@/i18n/namespaces";
import { Observer } from "mobx-react-lite";
import { MeetingPageContent } from "../components/page-components";
import { CallPreview } from "./call-preview";
import { DeviceSetupPanel } from "./device-setup-panel";
import { JoinIssuesModal } from "./join-issues-modal";
import { JoinErrorDisplay, JoinMeetingButton, MeetingStartedBanner } from "./shared-components";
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
                        const hasError = preCallStore.prepareJoinState.isError;
                        const canJoin = preCallStore.canJoinMeeting;
                        const liveParticipants = preCallStore.heartbeatStore.liveParticipants;
                        const profilePictureMap = preCallStore.meetingStore.profilePictureMap;
                        
                        return (
                            <>
                                {/* Show error if present and meeting not ready */}
                                {hasError && !canJoin && (
                                    <JoinErrorDisplay error={preCallStore.prepareJoinState.error} />
                                )}
                                
                                {/* Show meeting started banner when ready */}
                                {canJoin && (
                                    <MeetingStartedBanner
                                        participants={liveParticipants}
                                        message={t("status.meetingStarted", {ns: meetingNamespace})}
                                        profilePictureMap={profilePictureMap}
                                    />
                                )}
                                
                                <JoinMeetingButton
                                    label={t("actions.joinNow", {ns: meetingNamespace})}
                                    onClick={() => preCallStore.joinMeeting()}
                                    loading={preCallStore.prepareJoinState.isLoading}
                                    glowing={canJoin}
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
