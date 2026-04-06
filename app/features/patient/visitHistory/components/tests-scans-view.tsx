import type { ConsultationRecord } from "@/features/admin/patientmgmt/consultationform/model";
import { FormCard, FormCardSection, FormSectionHeader, FormSectionTitle, FormSectionContent } from "@/features/shared/components/card/form-card";

export function TestsScansView({ consultation, t }: { consultation: ConsultationRecord, t: any }) {
    const hasInvestigations = consultation.investigations && consultation.investigations.length > 0;

    const renderValue = (text: string | null | undefined) => {
        if (!text) return <span className="text-slate-400 italic block">-</span>;
        return <span className="text-slate-700 block text-sm leading-relaxed">{text.trim() || "-"}</span>;
    };

    const testItems = hasInvestigations ? consultation.investigations.filter(i => i.test).map(inv => inv.test).join(', ') : "";
    const scanItems = hasInvestigations ? consultation.investigations.filter(i => i.scans).map(inv => inv.scans).join(', ') : "";

    return (
        <div className="space-y-4">
            <FormCard>
                <FormCardSection>
                    <FormSectionHeader>
                        <FormSectionTitle className="px-3 sm:px-6">{t("lab.tests")}</FormSectionTitle>
                    </FormSectionHeader>
                    <FormSectionContent className="p-4 sm:p-6">
                        {renderValue(testItems)}
                    </FormSectionContent>
                </FormCardSection>
            </FormCard>

            <FormCard>
                <FormCardSection>
                    <FormSectionHeader>
                        <FormSectionTitle className="px-3 sm:px-6">{t("scans.imaging")}</FormSectionTitle>
                    </FormSectionHeader>
                    <FormSectionContent className="p-4 sm:p-6">
                        {renderValue(scanItems)}
                    </FormSectionContent>
                </FormCardSection>
            </FormCard>
        </div>
    );
}
