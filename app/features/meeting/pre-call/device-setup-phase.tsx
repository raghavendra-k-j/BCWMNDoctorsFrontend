import { meetingNamespace } from "@/i18n/namespaces";
import { Observer } from "mobx-react-lite";
import { MeetingFixedPageContent } from "../components/page-components";
import { CallPreview } from "./call-preview";
import { DeviceSetupPanel } from "./device-setup-panel";
import { JoinMeetingButton } from "./shared-components";
import { usePreCallStore } from "./store";

export function DeviceSetupPhase() {
    const preCallStore = usePreCallStore();
    const { t } = preCallStore;
    return (
        <MeetingFixedPageContent className="flex flex-col">

            {/* Main Content */}
            <div className="flex-1 overflow-y-auto meeting-scrollbar p-4 lg:p-6">
                <div className="container mx-auto min-h-full">
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 h-full">
                        <div className="lg:col-span-7 w-full">
                            <CallPreview />
                        </div>
                        <div className="lg:col-span-5 w-full">
                            <DeviceSetupPanel />
                        </div>
                    </div>
                </div>
            </div>

            {/* Footer */}
            <div className="flex-none p-4 border-t border-(--meeting-border-default) bg-(--meeting-surface) lg:hidden">
                <Observer>
                    {() => (
                        <JoinMeetingButton
                            label={t("join_now_btn", {ns: meetingNamespace})}
                            onClick={() => preCallStore.joinMeeting()}
                            loading={preCallStore.prepareJoinState.isLoading}
                            className="w-full"
                        />
                    )}
                </Observer>
            </div>

        </MeetingFixedPageContent>
    );
}
