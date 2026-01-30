import React from "react";
import type { ConsultationRecord } from "../model";
import { FormCardSection, FormSectionHeader, FormSectionTitle, FormSectionContent } from "@/features/shared/components/card/form-card";
import { FormDataItem } from "@/features/shared/components/form/form-data-item";
import { formatDate } from "@/core/utils/date-fmt";

export function VisitFormView({ consultation, t }: { consultation: ConsultationRecord, t: any }) {
    const renderValue = (text: string | null | undefined) => {
        if (!text) return "-";
        return text.trim() || "-";
    };

    return (
        <>
            {/* Visit Information */}
            <FormCardSection>
                <FormSectionHeader>
                    <FormSectionTitle className="text-sm sm:text-base">{t("visitInfo")}</FormSectionTitle>
                </FormSectionHeader>
                <FormSectionContent className="grid grid-cols-1 lg:grid-cols-2 gap-3 sm:gap-4 p-3 sm:p-4 lg:p-6">
                    <FormDataItem
                        label={t("category")}
                        value={renderValue(consultation.visitCategory)}
                        className="text-sm"
                    />
                    <FormDataItem
                        label={t("nextAppointment")}
                        value={consultation.followUpDate ? formatDate(new Date(consultation.followUpDate)) : "-"}
                        className="text-sm"
                    />
                </FormSectionContent>
            </FormCardSection>

            {/* Patient Complaints & Symptoms */}
            <FormCardSection>
                <FormSectionHeader>
                    <FormSectionTitle className="text-sm sm:text-base">{t("complaintsAndSymptoms")}</FormSectionTitle>
                </FormSectionHeader>
                <FormSectionContent className="grid grid-cols-1 lg:grid-cols-2 gap-3 sm:gap-4 p-3 sm:p-4 lg:p-6">
                    <FormDataItem
                        label={t("chiefComplaints")}
                        value={renderValue(consultation.complaints)}
                        className="text-sm"
                    />
                    <FormDataItem
                        label={t("symptoms")}
                        value={renderValue(consultation.symptoms)}
                        className="text-sm"
                    />
                </FormSectionContent>
            </FormCardSection>

            {/* Clinical Assessment */}
            <FormCardSection>
                <FormSectionHeader>
                    <FormSectionTitle className="text-sm sm:text-base">{t("clinicalAssessment")}</FormSectionTitle>
                </FormSectionHeader>
                <FormSectionContent className="grid grid-cols-1 lg:grid-cols-3 gap-3 sm:gap-4 p-3 sm:p-4 lg:p-6">
                    <FormDataItem
                        label={t("diagnosis")}
                        value={renderValue(consultation.diagnosis)}
                        className="text-sm"
                    />
                    <FormDataItem
                        label={t("risks")}
                        value={renderValue(consultation.risks)}
                        className="text-sm"
                    />
                    <FormDataItem
                        label={t("planOfManagement")}
                        value={renderValue(consultation.planOfManagement)}
                        className="text-sm"
                    />
                </FormSectionContent>
            </FormCardSection>
        </>
    );
}
