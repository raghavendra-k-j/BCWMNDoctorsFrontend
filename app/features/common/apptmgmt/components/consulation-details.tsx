import type { ApptType } from "@/domain/common/models/appt-type";
import type { ClinicalCategory } from "@/domain/common/models/clinical-category";
import { apptBaseNamespace } from "@/i18n/namespaces";
import { ReadMore } from "@/ui/components/readmore";
import type { TFunction } from "i18next";
import { Stethoscope } from "lucide-react";
import { ApptCard, ApptCardHeader, ApptDetailItem } from "./appt-card";

export interface ConsultationDetailsProps {
    clinicalCategory: ClinicalCategory;
    apptType: ApptType;
    reason: string | null;
    symptoms: string | null;
    t: TFunction;
    className?: string;
}

/**
 * Shared consultation details component used by both admin and patient views.
 * Displays clinical category, appointment type, reason, and symptoms in a card format.
 */
export function ConsultationDetails({
    clinicalCategory,
    apptType,
    reason,
    symptoms,
    t,
    className
}: ConsultationDetailsProps) {
    return (
        <ApptCard className={className}>
            <ApptCardHeader
                title={t("labels.consulationDetails", { ns: apptBaseNamespace })}
                icon={Stethoscope}
                iconBgClass="bg-emerald-50"
                iconColorClass="text-emerald-600"
            />

            <div className="flex flex-col divide-y divide-default">
                <ApptDetailItem
                    label={t("labels.apptClinicalCategory", { ns: apptBaseNamespace })}
                    value={clinicalCategory.name}
                />

                <ApptDetailItem
                    label={t("labels.apptType", { ns: apptBaseNamespace })}
                    value={apptType.name}
                />

                <ApptDetailItem
                    label={t("labels.reason", { ns: apptBaseNamespace })}
                    value={<ReadMore>{reason || "-"}</ReadMore>}
                />

                <ApptDetailItem
                    label={t("labels.symptoms", { ns: apptBaseNamespace })}
                    value={<ReadMore>{symptoms || "-"}</ReadMore>}
                />
            </div>
        </ApptCard>
    );
}
