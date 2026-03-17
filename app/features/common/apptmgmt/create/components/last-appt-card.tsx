import { formatDateTime } from "@/core/utils/date-fmt";
import { formatFullName } from "@/core/utils/name";
import type { ApptDetails } from "@/domain/appt/models/appt-details";
import { formatAmtWithSymbol } from "@/domain/common/utils/amount-fmt";
import { ComponentError } from "@/features/common/shared/components/component-error";
import { ComponentLoader } from "@/features/common/shared/components/component-loader";
import { ApptDerivedStatusBadge } from "@/features/shared/components/badges/appt-status-badge";
import { apptBaseNamespace } from "@/i18n/namespaces";
import { Button } from "@/ui/components/button";
import { cn } from "@/ui/utils/cn";
import { DataState } from "@/ui/utils/data-state";
import { ArrowUpRight } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";

export function LastApptDetailsView({
    lastApptState,
    onRetry,
    detailsLink
}: {
    lastApptState: DataState<ApptDetails | null>;
    onRetry: () => void;
    detailsLink?: (apptId: string) => string;
}) {
    const { t } = useTranslation(apptBaseNamespace);
    const appointment = lastApptState.value;

    let content: React.ReactNode;
    if (lastApptState.isLoading) {
        content = <ComponentLoader />;
    } else if (lastApptState.isError) {
        content = <ComponentError error={lastApptState.error} onRetry={onRetry} />;
    } else if (!appointment) {
        content = (
            <p className="text-sm text-secondary p-4">{t('rescheduleHistory.emptyDescription')}</p>
        );
    } else {
        const { doctorInfo, slotInfo, consultationMode, clinicalCategory, derivedStatus, apptType, paymentInfo, isFreeAppointment } = appointment;
        const doctorFullName = formatFullName(doctorInfo.firstName, doctorInfo.lastName, doctorInfo.salutation);
        const feeDisplay = isFreeAppointment ? t("paymentStatus.free") : formatAmtWithSymbol(paymentInfo?.totalAmount!);
        content = (
            <div className="grid grid-cols-1 @xs/last-appt:grid-cols-2 gap-y-4 gap-x-6 px-4 py-3">
                <DetailItem 
                    label={t('labels.doctor')} 
                    value={doctorFullName}
                    className="@xs/last-appt:col-span-2"
                />
                <DetailItem 
                    label={t('labels.apptDateTime')} 
                    value={formatDateTime(slotInfo.startsAt)}
                    className="@xs/last-appt:col-span-2"
                />
                <DetailItem
                    label={t('labels.apptClinicalCategory')} 
                    value={clinicalCategory.name} 
                />
                <DetailItem 
                    label={t('labels.apptType')} 
                    value={apptType.name} 
                />
                <DetailItem 
                    label={t('labels.status')} 
                    value={<ApptDerivedStatusBadge status={derivedStatus} />} 
                />
                {feeDisplay !== undefined && (
                    <DetailItem 
                        label={t('labels.fee')} 
                        value={feeDisplay}
                    />
                )}
            </div>
        );
    }

    return (
        <div className="border border-default rounded-(--input-radius) overflow-hidden @container/last-appt">
            <div className="px-3 py-2 border-b border-default flex items-center justify-between">
                <span className="text-sm font-semibold">{t('labels.lastAppt')}</span>
                {appointment && detailsLink && (
                     <Button variant="link" size="sm" asChild className="h-auto p-0 text-xs text-primary font-medium hover:text-primary-dark">
                         <Link target="_blank" to={detailsLink(appointment.apptId)} className="flex items-center gap-1">
                             {t('actions.viewAppt')}
                             <ArrowUpRight className="size-3" />
                         </Link>
                     </Button>
                )}
            </div>
            <div>
                {content}
            </div>
        </div>
    );
}

function DetailItem({ label, value, className }: { label: string; value: React.ReactNode, className?: string }) {
    return (
        <div className={cn("flex flex-col min-w-0", className)}>
            <span className="text-xs text-secondary tracking-wide mb-1">{label}</span>
            <div className="text-sm text-default font-medium min-w-0 wrap-break-word flex items-center">
                {value}
            </div>
        </div>
    );
}