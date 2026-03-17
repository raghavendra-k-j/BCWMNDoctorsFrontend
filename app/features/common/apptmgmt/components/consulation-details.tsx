import type { ApptType } from "@/domain/common/models/appt-type";
import type { ClinicalCategory } from "@/domain/common/models/clinical-category";
import type { ConsultationMode } from "@/domain/common/models/consulation-mode";
import { formatAmtWithSymbol } from "@/domain/common/utils/amount-fmt";
import { apptBaseNamespace } from "@/i18n/namespaces";
import { ReadMore } from "@/ui/components/readmore";
import { cn } from "@/ui/utils/cn";
import type { TFunction } from "i18next";
import { Stethoscope } from "lucide-react";
import { ApptCard, ApptCardHeader, ApptDetailItem } from "./appt-card";

export interface ConsultationDetailsProps {
    apptId?: string;
    consultationMode?: ConsultationMode;
    clinicalCategory: ClinicalCategory;
    apptType: ApptType;
    reason: string | null;
    symptoms: string | null;
    totalAmount: number | null;
    t: TFunction;
    className?: string;
}

/**
 * Shared consultation details component used by both admin and patient views.
 * Displays clinical category, appointment type, reason, and symptoms in a card format.
 * Code Review: COMPLETED
 */
export function ConsultationDetails({
    apptId,
    consultationMode,
    clinicalCategory,
    apptType,
    reason,
    symptoms,
    totalAmount,
    t,
    className
}: ConsultationDetailsProps) {
    return (
        <ApptCard className={cn("@container/consultation", className)}>
            <ApptCardHeader
                title={t("labels.consulationDetails", { ns: apptBaseNamespace })}
                icon={Stethoscope}
                iconBgClass="bg-(--color-emerald-soft)"
                iconColorClass="text-(--color-emerald-on-soft)"
                headerFgClass="text-(--color-emerald-on-soft)"
            />

            <div className="flex flex-col divide-y divide-default">
                {(apptId || consultationMode) && (
                    <div className="grid grid-cols-1 @xl/consultation:grid-cols-2 divide-y @xl/consultation:divide-y-0 @xl/consultation:divide-x divide-default">
                        {apptId && (
                            <ApptDetailItem
                                label={t("labels.apptId", { ns: apptBaseNamespace })}
                                value={apptId}
                            />
                        )}
                        {consultationMode && (
                            <ApptDetailItem
                                label={t("labels.consultationMode", { ns: apptBaseNamespace })}
                                value={consultationMode.label}
                            />
                        )}
                    </div>
                )}

                <div className="grid grid-cols-1 @xl/consultation:grid-cols-2 divide-y @xl/consultation:divide-y-0 @xl/consultation:divide-x divide-default">
                    <ApptDetailItem
                        label={t("labels.apptClinicalCategory", { ns: apptBaseNamespace })}
                        value={clinicalCategory.name}
                    />

                    <ApptDetailItem
                        label={t("labels.apptType", { ns: apptBaseNamespace })}
                        value={apptType.name}
                    />
                </div>

                <div className="divide-y divide-default">
                    <ApptDetailItem
                        label={t("labels.reason", { ns: apptBaseNamespace })}
                        value={<ReadMore>{reason || "-"}</ReadMore>}
                    />

                    <ApptDetailItem
                        label={t("labels.symptoms", { ns: apptBaseNamespace })}
                        value={<ReadMore>{symptoms || "-"}</ReadMore>}
                    />

                    {totalAmount != null && (
                        <ApptDetailItem
                            label={t("labels.totalAmount", { ns: apptBaseNamespace })}
                            value={formatAmtWithSymbol(totalAmount)}
                        />
                    )}
                </div>
            </div>
        </ApptCard>
    );
}
