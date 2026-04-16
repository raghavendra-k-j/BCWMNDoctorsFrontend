import { ApptComputedStatus } from "@/domain/appt/models/appt-common-types";
import type { MedicalRecordsStatus } from "@/domain/appt/models/medical-records-status";
import { ApptActionsView } from "@/features/common/apptmgmt/components/appt-actions-view";
import { ApptBasicInfo } from "@/features/common/apptmgmt/components/appt-basic-info";
import { ApptCard } from "@/features/common/apptmgmt/components/appt-card";
import { ApptExpiredView } from "@/features/common/apptmgmt/components/appt-expired-view";
import {
    ApptCancellationSection,
    ApptSlotExpiredView,
    ApptTentativeView
} from "@/features/common/apptmgmt/components/appt-state-views";
import { ApptStatusHeader } from "@/features/common/apptmgmt/components/appt-status-header";
import { RescheduleHistoryDialog } from "@/features/common/apptmgmt/components/reschedule-history-dialog";
import { reportUploadStatusUIConfigs } from "@/features/common/apptmgmt/components/status-ui-config";
import {
    shouldShowMedicalRecordsViewButton,
    shouldShowMedicalReportsWriteButton
} from "@/features/common/permissions/appt-permission-util";
import { apptBaseNamespace } from "@/i18n/namespaces";
import { Button } from "@/ui/components/button/button";
import { cn } from "@/ui/utils/cn";
import type { TFunction } from "i18next";
import { FileText, UploadCloud } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useApptDetailsStore } from "../store";

//#region Appt Overview Card
export function ApptOverviewCard({ className }: { className?: string }) {
    const store = useApptDetailsStore();
    const apptDetails = store.apptDetails;
    const computedApptStatus = store.computedApptStatus;

    const canViewReports = shouldShowMedicalRecordsViewButton({
        currentUser: store.actor,
        apptDerivedStatus: apptDetails.derivedStatus
    });

    const canWriteReports = shouldShowMedicalReportsWriteButton({
        currentUser: store.actor,
        apptDerivedStatus: apptDetails.derivedStatus
    });

    return (
        <>
        <ApptCard className={className}>
            {/* Status Header */}
            <ApptStatusHeader
                status={computedApptStatus}
                t={store.t}
                isLive={apptDetails.meetingDetails?.isLiveNow}
            />

            {/* Reservation Expired */}
            {computedApptStatus === ApptComputedStatus.RESERVATION_EXPIRED && (
                <ApptSlotExpiredView
                    actor={store.actor}
                    patientId={apptDetails.patientInfo.patientId}
                    t={store.t}
                />
            )}

            {/* Appointment Expired */}
            {computedApptStatus === ApptComputedStatus.EXPIRED && (
                <ApptExpiredView
                    actor={store.actor}
                    patientId={apptDetails.patientInfo.patientId}
                    t={store.t}
                />
            )}

            {/* Awaiting Confirmation */}
            {computedApptStatus === ApptComputedStatus.AWAITING_CONFIRMATION && (
                <ApptTentativeView
                    actor={store.actor}
                    patientId={apptDetails.patientInfo.patientId}
                    appointmentId={store.apptId}
                    holdExpiresAt={apptDetails.slotInfo.holdExpiresAt!}
                    totalAmount={apptDetails.paymentInfo?.totalAmount!}
                    t={store.t}
                />
            )}

            {/* Cancelled */}
            {computedApptStatus === ApptComputedStatus.CANCELLED && (
                <ApptCancellationSection
                    cancellationInfo={apptDetails.cancellationInfo!}
                    t={store.t}
                    actor={store.actor}
                />
            )}

            {/* Basic Info: Date, Doctor, Patient */}
            <ApptBasicInfo
                slotInfo={apptDetails.slotInfo}
                patientInfo={apptDetails.patientInfo}
                doctorInfo={apptDetails.doctorInfo}
                lastRescheduleInfo={apptDetails.lastRescheduleInfo}
                actor={store.actor}
                meetingDetails={apptDetails.meetingDetails}
            />

            {/* Medical Records Reports */}
            {canViewReports && (
                <div className="border-t border-default px-4 py-3">
                    <ReportUploadStatusView
                        status={apptDetails.medicalRecordsStatus}
                        isUploadable={canWriteReports}
                        onAction={() => store.goToReportsRoute()}
                        t={store.t}
                    />
                </div>
            )}

            {/* Actions Section */}
            <Observer>
                {() => (
                    <ApptActionsView
                        status={apptDetails.status}
                        actor={store.actor}
                        doctorId={apptDetails.doctorInfo.doctorId}
                        patientId={apptDetails.patientInfo.patientId}
                        meetingDetails={apptDetails.meetingDetails}
                        consultationMode={apptDetails.consultationMode}
                        hasVisitInfo={!!apptDetails.visitInfo}
                        isSlotExpired={computedApptStatus === ApptComputedStatus.RESERVATION_EXPIRED}
                        isApptExpired={computedApptStatus === ApptComputedStatus.EXPIRED}
                        meetingActionState={store.meetingActionState}
                        isAnotherMeetingOpenInApp={store.isAnotherMeetingOpenInApp}
                        onMeetingPrimaryAction={store.inAppMeetingStore ? () => store.handleMeetingPrimaryAction() : undefined}
                        onViewVisit={() => store.viewVisit()}
                        onReschedule={() => store.setRescheduleDialogOpen(true)}
                        onCancel={() => store.setCancelDialogOpen(true)}
                        onComplete={() => store.setCompleteDialogOpen(true)}
                        t={store.t}
                    />
                )}
            </Observer>
        </ApptCard>

        <Observer>
            {() => (
                <RescheduleHistoryDialog
                    apptId={store.apptId}
                    open={store.isRescheduleHistoryDialogOpen}
                    onOpenChange={(open) => store.setRescheduleHistoryDialogOpen(open)}
                />
            )}
        </Observer>
        </>
    );
}
//#endregion

//#region Reports Status View
function ReportUploadStatusView({
    status,
    isUploadable,
    onAction,
    t
}: {
    status: MedicalRecordsStatus;
    isUploadable: boolean;
    onAction: () => void;
    t: TFunction;
}) {
    const config = reportUploadStatusUIConfigs[status];
    return (
        <div className="flex items-center justify-between gap-4 w-full">
            <div className="flex items-center gap-2">
                <FileText className="size-4 text-secondary shrink-0" />
                <span className="text-sm text-secondary font-medium">{t("labels.reportsStatus", { ns: apptBaseNamespace })}:</span>
                <span
                    className={cn(
                        "inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium",
                        config.badgeBgClassName,
                        config.badgeFgClassName,
                    )}
                >
                    {config.label}
                </span>
            </div>

            <Button
                variant="primary-soft"
                size="sm"
                onClick={onAction}
            >
                <UploadCloud className="size-4 mr-1.5" />
                {isUploadable ? t("actions.uploadReports", { ns: apptBaseNamespace }) : t("actions.viewReports", { ns: apptBaseNamespace })}
            </Button>
        </div>
    );
}
//#endregion
