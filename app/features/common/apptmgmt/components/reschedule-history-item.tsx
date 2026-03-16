/**
 * Reschedule History Item Component
 * Code Review: COMPLETED
 */

import { formatDate, formatTime } from "@/core/utils/date-fmt";
import { formatFullName } from "@/core/utils/name";
import type { RescheduleHistoryItem as RescheduleHistoryItemType } from "@/domain/appt/models/reschedule-history";
import { apptBaseNamespace } from "@/i18n/namespaces";
import { useTranslation } from "react-i18next";

interface RescheduleHistoryItemProps {
    item: RescheduleHistoryItemType;
}

export function RescheduleHistoryItemView({ item }: RescheduleHistoryItemProps) {
    const { t } = useTranslation(apptBaseNamespace);

    const previousDoctorName = formatFullName(
        item.previousSlot.doctorInfo.firstName,
        item.previousSlot.doctorInfo.lastName,
        item.previousSlot.doctorInfo.salutation,
    );
    const newDoctorName = formatFullName(
        item.newSlot.doctorInfo.firstName,
        item.newSlot.doctorInfo.lastName,
        item.newSlot.doctorInfo.salutation,
    );

    return (
        <div className="bg-surface border border-default shadow-sm overflow-hidden">
            {/* Slot Comparison — Two side-by-side mini cards */}
            <div className="p-3 flex items-stretch gap-3">
                {/* FROM Card */}
                <div className="flex-1 rounded-md bg-neutral-50 border border-neutral-200 p-2.5 space-y-1.5">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-neutral-500 leading-none">
                        From
                    </span>
                    <div className="space-y-1">
                        <SlotRow label="Date" value={formatDate(item.previousSlot.startsAt)} />
                        <SlotRow label="Time" value={`${formatTime(item.previousSlot.startsAt)} – ${formatTime(item.previousSlot.endsAt)}`} />
                        <SlotRow label="Doctor" value={previousDoctorName} />
                    </div>
                </div>

                {/* Arrow */}
                <div className="flex items-center shrink-0">
                    <span className="text-neutral-400 text-sm">→</span>
                </div>

                {/* TO Card */}
                <div className="flex-1 rounded-md bg-primary-50 border border-primary-200 p-2.5 space-y-1.5">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-primary-600 leading-none">
                        To
                    </span>
                    <div className="space-y-1">
                        <SlotRow label="Date" value={formatDate(item.newSlot.startsAt)} variant="new" />
                        <SlotRow label="Time" value={`${formatTime(item.newSlot.startsAt)} – ${formatTime(item.newSlot.endsAt)}`} variant="new" />
                        <SlotRow label="Doctor" value={newDoctorName} variant="new" />
                    </div>
                </div>
            </div>

            {/* Footer: Reason, Rescheduled By, Rescheduled On */}
            <div className="px-3 py-2.5 bg-neutral-50 border-t border-secondary space-y-1 text-[13px]">
                {item.rescheduleReason && (
                    <div className="flex items-baseline gap-2">
                        <span className="text-secondary text-xs font-medium shrink-0 min-w-[105px]">Reason</span>
                        <span className="text-default">{item.rescheduleReason}</span>
                    </div>
                )}
                {item.rescheduledBy && (
                    <div className="flex items-baseline gap-2">
                        <span className="text-secondary text-xs font-medium shrink-0 min-w-[105px]">Rescheduled By</span>
                        <span className="text-default">
                            {item.rescheduledBy.name}
                            <span className="ml-1 inline-flex items-center px-1.5 py-px rounded-full text-[11px] font-semibold bg-primary-100 text-primary-700 leading-tight align-text-bottom">
                                {item.rescheduledBy.userType.isStaff ? "Staff" : "Patient"}
                            </span>
                        </span>
                    </div>
                )}
                <div className="flex items-baseline gap-2">
                    <span className="text-secondary text-xs font-medium shrink-0 min-w-[105px]">Rescheduled On</span>
                    <span className="text-default">
                        {formatDate(item.rescheduledAt)} {t("labels.at", { ns: apptBaseNamespace })} {formatTime(item.rescheduledAt)}
                    </span>
                </div>
            </div>
        </div>
    );
}

//#region Slot Row

interface SlotRowProps {
    label: string;
    value: string;
    variant?: "previous" | "new";
}

function SlotRow({ label, value, variant = "previous" }: SlotRowProps) {
    const isNew = variant === "new";
    return (
        <div className="flex items-baseline gap-2 text-[12px]">
            <span className={`shrink-0 min-w-[40px] font-medium ${isNew ? "text-primary-400" : "text-neutral-400"}`}>
                {label}
            </span>
            <span className={isNew ? "text-primary-700 font-medium" : "text-neutral-600"}>
                {value}
            </span>
        </div>
    );
}

//#endregion