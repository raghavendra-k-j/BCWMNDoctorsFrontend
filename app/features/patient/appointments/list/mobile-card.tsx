import { formatDate, formatTime } from "@/core/utils/date-fmt";
import { formatFullName } from "@/core/utils/name";
import {
    ApptDerivedPaymentStatus,
    ApptDerivedStatus,
    ApptDerivedUserStatus,
    ApptPaymentDerivedUserStatus,
    apptDerivedUserStatuses,
    apptPaymentDerivedStatuses,
} from "@/domain/appt/models/appt-derived-statuses";
import type { ApptListItem } from "@/domain/appt/models/appt-list-item";
import { MedicalRecordsStatus } from "@/domain/appt/models/medical-records-status";
import { isReportsAccessibleInThisState, isReportsUploadableInThisState } from "@/domain/appt/utils/appt-common-utils";
import {
    apptPaymentStatusUIConfigs,
    apptStatusUIConfigs,
    reportUploadStatusUIConfigs,
} from "@/features/common/apptmgmt/components/status-ui-config";
import { serverFileUrlSafe } from "@/infra/api/server-file";
import { Avatar } from "@/ui/components/avatar";
import { cn } from "@/ui/utils/cn";
import { Calendar, ChevronRight, Clock, FileText, UploadCloud } from "lucide-react";

// ─── Props ───────────────────────────────────────────────────────────────────

export interface ApptMobileCardProps {
    appt: ApptListItem;
    onViewAppt: (id: string) => void;
    onUploadReports: (id: string) => void;
}

// ─── Card Component ──────────────────────────────────────────────────────────

export function ApptMobileCard({ appt, onViewAppt, onUploadReports }: ApptMobileCardProps) {
    const doctorFullName = formatFullName(appt.doctorFirstName, appt.doctorLastName, appt.doctorSalutation);

    return (
        <div
            className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden active:bg-gray-50 transition-colors cursor-pointer"
            onClick={() => onViewAppt(appt.apptId)}
        >
            <div className="px-4 py-3">
                {/* Status + Arrow */}
                <div className="flex items-center justify-between mb-2.5">
                    <MobileApptStatusChip status={appt.derivedStatus} />
                    <ChevronRight className="size-4 text-gray-300 shrink-0" />
                </div>

                {/* Doctor info */}
                <div className="flex items-center gap-3">
                    <Avatar
                        id={appt.doctorId}
                        name={appt.doctorFirstName}
                        imageUrl={serverFileUrlSafe(appt.doctorProfilePictureUrl)}
                    />
                    <div className="flex-1 min-w-0">
                        <p className="font-semibold text-sm text-default truncate">{doctorFullName}</p>
                        {appt.doctorSpeciality && (
                            <p className="text-xs text-secondary truncate">{appt.doctorSpeciality}</p>
                        )}
                    </div>
                </div>

                {/* Appointment Date */}
                <div className="mt-3 flex items-center gap-2">
                    <Calendar className="size-3.5 text-gray-400 shrink-0" />
                    <span className="text-xs text-gray-500">Appointment Date:</span>
                    <span className="text-xs font-medium text-gray-700">
                        {formatDate(appt.slotStartsAt)}
                    </span>
                </div>

                {/* Appointment Time */}
                <div className="mt-1.5 flex items-center gap-2">
                    <Clock className="size-3.5 text-gray-400 shrink-0" />
                    <span className="text-xs text-gray-500">Appointment Time:</span>
                    <span className="text-xs font-medium text-gray-700">
                        {formatTime(appt.slotStartsAt)}
                    </span>
                </div>

                {/* Reports row */}
                <div className="border-t border-gray-100 mt-3 pt-2.5">
                    <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5">
                            <FileText className="size-3.5 text-gray-400 shrink-0" />
                            <span className="text-xs text-gray-500">Reports:</span>
                            <MobileReportsChip status={appt.medicalRecordsStatus} />
                        </div>
                        {isReportsAccessibleInThisState(appt.status) && (
                            <button
                                type="button"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    onUploadReports(appt.apptId);
                                }}
                                className="flex items-center gap-1.5 text-xs font-medium text-primary bg-primary/5 hover:bg-primary/10 active:bg-primary/15 px-3 py-1.5 rounded-full transition-colors shrink-0"
                            >
                                <UploadCloud className="size-3.5" />
                                {isReportsUploadableInThisState(appt.status, appt.derivedStatus === ApptDerivedStatus.EXPIRED) ? "Upload Reports" : "View Reports"}
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}

// ─── Status Chip Components ──────────────────────────────────────────────────

function MobileApptStatusChip({ status }: { status: ApptDerivedStatus }) {
    const configKey = deriveUserStatus(status);
    const config = apptStatusUIConfigs[configKey];
    const label = apptDerivedUserStatuses[status];

    return (
        <span
            className={cn(
                "inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium",
                config.bgClassName,
                config.fgClassName,
            )}
        >
            {label}
        </span>
    );
}

function MobilePaymentChip({ status }: { status: ApptDerivedPaymentStatus }) {
    const configKey = derivePaymentUserStatus(status);
    const config = apptPaymentStatusUIConfigs[configKey];
    const label = apptPaymentDerivedStatuses[status];

    return (
        <span
            className={cn(
                "inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium",
                config.badgeBgClassName,
                config.badgeFgClassName,
            )}
        >
            {label}
        </span>
    );
}

function MobileReportsChip({ status }: { status: MedicalRecordsStatus }) {
    const config = reportUploadStatusUIConfigs[status];

    return (
        <span
            className={cn(
                "inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium",
                config.badgeBgClassName,
                config.badgeFgClassName,
            )}
        >
            {config.label}
        </span>
    );
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

function deriveUserStatus(status: ApptDerivedStatus): ApptDerivedUserStatus {
    switch (status) {
        case ApptDerivedStatus.PAYMENT_PENDING:
            return ApptDerivedUserStatus.PAYMENT_PENDING;
        case ApptDerivedStatus.CONFIRMED:
            return ApptDerivedUserStatus.CONFIRMED;
        case ApptDerivedStatus.COMPLETED:
            return ApptDerivedUserStatus.COMPLETED;
        case ApptDerivedStatus.CANCELLED:
        case ApptDerivedStatus.RESERVATION_EXPIRED:
            return ApptDerivedUserStatus.CANCELLED;
        case ApptDerivedStatus.EXPIRED:
            return ApptDerivedUserStatus.EXPIRED;
    }
}

function derivePaymentUserStatus(status: ApptDerivedPaymentStatus): ApptPaymentDerivedUserStatus {
    switch (status) {
        case ApptDerivedPaymentStatus.NO_CHARGE:
            return ApptPaymentDerivedUserStatus.NO_CHARGE;
        case ApptDerivedPaymentStatus.PENDING:
            return ApptPaymentDerivedUserStatus.PENDING;
        case ApptDerivedPaymentStatus.PAID:
            return ApptPaymentDerivedUserStatus.PAID;
        case ApptDerivedPaymentStatus.CANCELLED:
        case ApptDerivedPaymentStatus.RESERVATION_EXPIRED:
            return ApptPaymentDerivedUserStatus.CANCELLED;
        case ApptDerivedPaymentStatus.REFUNDED:
            return ApptPaymentDerivedUserStatus.REFUNDED;
    }
}
