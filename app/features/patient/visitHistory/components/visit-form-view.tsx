import type { ConsultationRecord } from "@/features/admin/patientmgmt/consultationform/model";
import { FormCard, FormCardSection, FormSectionHeader, FormSectionTitle, FormSectionContent } from "@/features/shared/components/card/form-card";
import { FormDataItem } from "@/features/shared/components/form/form-data-item";
import { formatDate } from "@/core/utils/date-fmt";

export function VisitFormView({ consultation, t }: { consultation: ConsultationRecord, t: any }) {
    const renderValue = (text: string | null | undefined) => {
        if (!text) return "-";
        return text.trim() || "-";
    };

    return (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Visit Information */}
            <FormCard>
                <FormCardSection>
                    <FormSectionHeader>
                        <FormSectionTitle className="px-3 sm:px-6">{t("visit.info")}</FormSectionTitle>
                    </FormSectionHeader>
                    <FormSectionContent className="grid grid-cols-1 lg:grid-cols-2 gap-3 sm:gap-4 p-3 sm:p-4 lg:p-6">
                        <FormDataItem
                            label={t("category")}
                            value={renderValue(consultation.visitCategory)}
                        />
                        {/* <FormDataItem
                            label={t("followup.date")}
                            value={consultation.followUpDate ? formatDate(new Date(consultation.followUpDate)) : "-"}
                        /> */}

                    </FormSectionContent>
                </FormCardSection>
            </FormCard>

            {/* Complaints */}
            <FormCard>
                <FormCardSection>
                    <FormSectionHeader>
                        <FormSectionTitle className="px-3 sm:px-6">{t("presenting.complaints")}</FormSectionTitle>
                    </FormSectionHeader>
                    <FormSectionContent className="p-3 sm:p-4 lg:p-6 text-sm break-words">
                        {renderValue(consultation.complaints)}
                    </FormSectionContent>
                </FormCardSection>
            </FormCard>

            {/* Follow-up Date */}
            <FormCard>
                <FormCardSection>
                    <FormSectionHeader>
                        <FormSectionTitle className="px-3 sm:px-6">{t("follow.up")}</FormSectionTitle>
                    </FormSectionHeader>
                    <FormSectionContent className="grid grid-cols-1 lg:grid-cols-2 gap-3 sm:gap-4 p-3 sm:p-4 lg:p-6">

                        <FormDataItem
                            label={t("followup.date")}
                            value={consultation.followUpDate ? formatDate(new Date(consultation.followUpDate)) : "-"}
                        />

                        <FormDataItem
                            label={t("followup.mode")}
                            value={renderValue(consultation.followUpMode)}
                        />
                        <FormDataItem
                            label={t("followup.instructions")}
                            value={renderValue(consultation.followUpInstructions)}
                        />

                    </FormSectionContent>

                </FormCardSection>
            </FormCard>

            {/* Symptoms */}
            <FormCard>
                <FormCardSection>
                    <FormSectionHeader>
                        <FormSectionTitle className="px-3 sm:px-6">{t("symptoms")}</FormSectionTitle>
                    </FormSectionHeader>
                    <FormSectionContent className="p-3 sm:p-4 lg:p-6 text-sm break-words">
                        {renderValue(consultation.symptoms)}
                    </FormSectionContent>
                </FormCardSection>
            </FormCard>

            {/* Diagnosis */}
            <FormCard>
                <FormCardSection>
                    <FormSectionHeader>
                        <FormSectionTitle className="px-3 sm:px-6">{t("diagnosis")}</FormSectionTitle>
                    </FormSectionHeader>
                    <FormSectionContent className="p-3 sm:p-4 lg:p-6 text-sm break-words">
                        {renderValue(consultation.diagnosis)}
                    </FormSectionContent>
                </FormCardSection>
            </FormCard>

            {/* Risks */}
            <FormCard>
                <FormCardSection>
                    <FormSectionHeader>
                        <FormSectionTitle className="px-3 sm:px-6">{t("risks")}</FormSectionTitle>
                    </FormSectionHeader>
                    <FormSectionContent className="p-3 sm:p-4 lg:p-6 text-sm break-words">
                        {renderValue(consultation.risks)}
                    </FormSectionContent>
                </FormCardSection>
            </FormCard>

            {/* Plan */}
            <FormCard>
                <FormCardSection>
                    <FormSectionHeader>
                        <FormSectionTitle className="px-3 sm:px-6">{t("plan.of.management")}</FormSectionTitle>
                    </FormSectionHeader>
                    <FormSectionContent className="p-3 sm:p-4 lg:p-6 text-sm break-words">
                        {renderValue(consultation.planOfManagement)}
                    </FormSectionContent>
                </FormCardSection>
            </FormCard>
        </div>
    );
}
