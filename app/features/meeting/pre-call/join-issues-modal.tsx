import { AlertTriangle, Camera, Mic, Wifi } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { Dialog, DialogContent } from "@/ui/components/dialog";
import { MeetingButton } from "../components/button";
import { MeetingModalCloseButton } from "../components/modal";
import { JoinIssueType, type JoinIssue } from "./models";
import { usePreCallStore } from "./store";

export function JoinIssuesModal() {
    const preCallStore = usePreCallStore();
    const { t } = preCallStore;
    const meetingZone = preCallStore.meetingZone;

    return (
        <Observer>
            {() => {
                if (!preCallStore.showJoinIssuesModal) return null;

                const issues = preCallStore.getJoinIssues();

                return (
                    <Dialog open={true} onOpenChange={(isOpen) => { if (!isOpen) preCallStore.closeJoinIssuesModal(); }}>
                        <DialogContent
                            overlayClassName="bg-(--meeting-modal-overlay-bg)"
                            className="relative max-w-md gap-0 p-0 bg-(--meeting-surface) border-(--meeting-border-strong) rounded-2xl shadow-(--meeting-modal-shadow) max-h-[80vh] overflow-hidden flex flex-col"
                        >
                            {/* Header */}
                            <div className="flex items-center justify-between px-6 py-4 border-b border-(--meeting-border-default)">
                                <h2 className="text-lg font-bold text-(--meeting-text-strong)">
                                    {t("joinIssues.modalTitle")}
                                </h2>
                                <MeetingModalCloseButton className="p-1.5 rounded-lg hover:bg-white/10" />
                            </div>

                            {/* Content */}
                            <div className="p-4 overflow-y-auto flex flex-col gap-3">
                                {issues.map((issue, index) => (
                                    <IssueCard
                                        key={index}
                                        issue={issue}
                                        t={t}
                                        onAction={() => handleIssueAction(issue.type, {
                                            preCallStore,
                                            meetingZone
                                        })}
                                    />
                                ))}
                            </div>

                            {/* Footer */}
                            <div className="p-4 border-t border-(--meeting-border-default)">
                                <MeetingButton
                                    variant="secondary"
                                    onClick={() => preCallStore.closeJoinIssuesModal()}
                                    className="w-full"
                                >
                                    {t("joinIssues.closeBtn")}
                                </MeetingButton>
                            </div>
                        </DialogContent>
                    </Dialog>
                );
            }}
        </Observer>
    );
}

function IssueCard({
    issue,
    t,
    onAction
}: {
    issue: JoinIssue;
    t: (key: string, options?: Record<string, unknown>) => string;
    onAction: () => void;
}) {
    const icon = getIssueIcon(issue.type);
    const actionButton = getActionButton(issue.type, t);

    return (
        <div className="flex gap-3 p-3 rounded-xl bg-(--meeting-surface-secondary)">
            <div className="flex items-center justify-center size-10 rounded-xl bg-red-500/20 shrink-0">
                {icon}
            </div>
            <div className="flex-1 min-w-0">
                <p className="font-medium text-(--meeting-text-default)">
                    {t(issue.titleKey)}
                </p>
                <p className="text-sm text-(--meeting-text-secondary) mt-0.5">
                    {t(issue.descriptionKey)}
                </p>
                {actionButton && (
                    <MeetingButton
                        size="sm"
                        variant="secondary"
                        onClick={onAction}
                        className="mt-2"
                    >
                        {actionButton}
                    </MeetingButton>
                )}
            </div>
        </div>
    );
}

function getIssueIcon(type: JoinIssueType) {
    const iconClass = "size-5 text-red-400";

    switch (type) {
        case JoinIssueType.CAMERA_REQUIRED:
            return <Camera className={iconClass} />;
        case JoinIssueType.MICROPHONE_REQUIRED:
            return <Mic className={iconClass} />;
        case JoinIssueType.SPEED_TEST_REQUIRED:
        case JoinIssueType.DOWNLOAD_SPEED_LOW:
        case JoinIssueType.UPLOAD_SPEED_LOW:
            return <Wifi className={iconClass} />;
        default:
            return <AlertTriangle className={iconClass} />;
    }
}

function getActionButton(type: JoinIssueType, t: (key: string) => string): string | null {
    switch (type) {
        case JoinIssueType.CAMERA_REQUIRED:
            return t("joinIssues.allowCameraBtn");
        case JoinIssueType.MICROPHONE_REQUIRED:
            return t("joinIssues.allowMicrophoneBtn");
        case JoinIssueType.SPEED_TEST_REQUIRED:
            return t("joinIssues.runTestBtn");
        default:
            return null;
    }
}

function handleIssueAction(
    type: JoinIssueType,
    { preCallStore, meetingZone }: { preCallStore: ReturnType<typeof usePreCallStore>; meetingZone: ReturnType<typeof usePreCallStore>['meetingZone'] }
) {
    switch (type) {
        case JoinIssueType.CAMERA_REQUIRED:
            meetingZone.requestCameraPermission();
            break;
        case JoinIssueType.MICROPHONE_REQUIRED:
            meetingZone.requestMicrophonePermission();
            break;
        case JoinIssueType.SPEED_TEST_REQUIRED:
            preCallStore.closeJoinIssuesModal();
            preCallStore.networkQualityStore.startSpeedTest();
            break;
    }
}
