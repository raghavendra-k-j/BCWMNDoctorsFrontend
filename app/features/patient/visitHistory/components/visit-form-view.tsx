import { useState } from "react";
import type { ConsultationRecord } from "@/features/admin/patientmgmt/consultationform/model";
import { FormCard, FormCardSection, FormSectionHeader, FormSectionTitle, FormSectionContent } from "@/features/shared/components/card/form-card";
import { FormDataItem } from "@/features/shared/components/form/form-data-item";
import { formatDate } from "@/core/utils/date-fmt";

const READ_MORE_LIMIT = 150;

function ExpandableText({ text }: { text: string }) {
    const [expanded, setExpanded] = useState(false);
    const isLong = text.length > READ_MORE_LIMIT;
    const displayed = isLong && !expanded ? text.slice(0, READ_MORE_LIMIT) : text;
    return (
        <div className="text-sm text-default leading-relaxed break-words">
            {displayed}
            {isLong && !expanded && <span className="text-secondary">...</span>}
            {isLong && (
                <button type="button" onClick={() => setExpanded(v => !v)} className="ml-1 text-primary text-xs font-semibold hover:underline">
                    {expanded ? "read less" : "read more"}
                </button>
            )}
        </div>
    );
}

function MobileSectionItem({ title, children }: { title: string; children: React.ReactNode }) {
    return (
        <div>
            <div className="px-4 pt-3 pb-1 bg-surface">
                <h3 className="text-sm font-semibold text-primary">{title}</h3>
            </div>
            <div className="px-4 pt-1 pb-3">{children}</div>
        </div>
    );
}

export function MobileVisitFormView({ consultation, t }: { consultation: ConsultationRecord; t: any }) {
    const val = (text: string | null | undefined) => text?.trim() || "-";
    return (
        <div className="bg-surface rounded-lg border border-default shadow-sm overflow-hidden">
            <MobileSectionItem title={t("presenting.complaints")}>
                <ExpandableText text={val(consultation.complaints)} />
            </MobileSectionItem>
            {consultation.symptoms?.trim() && (
                <>
                    <div className="mx-4 border-t border-default" />
                    <MobileSectionItem title={t("symptoms")}>
                        <ExpandableText text={val(consultation.symptoms)} />
                    </MobileSectionItem>
                </>
            )}
            {consultation.diagnosis?.trim() && (
                <>
                    <div className="mx-4 border-t border-default" />
                    <MobileSectionItem title={t("diagnosis")}>
                        <ExpandableText text={val(consultation.diagnosis)} />
                    </MobileSectionItem>
                </>
            )}
            {consultation.risks?.trim() && (
                <>
                    <div className="mx-4 border-t border-default" />
                    <MobileSectionItem title={t("risks")}>
                        <ExpandableText text={val(consultation.risks)} />
                    </MobileSectionItem>
                </>
            )}
            {consultation.planOfManagement?.trim() && (
                <>
                    <div className="mx-4 border-t border-default" />
                    <MobileSectionItem title={t("plan.of.management")}>
                        <ExpandableText text={val(consultation.planOfManagement)} />
                    </MobileSectionItem>
                </>
            )}
            {consultation.followUpDate && (
                <>
                    <div className="mx-4 border-t border-default" />
                    <MobileSectionItem title={t("next.appointment")}>
                        <span className="text-sm text-default">{formatDate(new Date(consultation.followUpDate))}</span>
                    </MobileSectionItem>
                </>
            )}
        </div>
    );
}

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
