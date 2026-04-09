import type { ConsultationRecord } from "@/features/admin/patientmgmt/consultationform/model";
import { FormCard, FormCardSection, FormSectionHeader, FormSectionTitle, FormSectionContent } from "@/features/shared/components/card/form-card";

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

export function MobileTestsScansView({ consultation, t }: { consultation: ConsultationRecord; t: any }) {
    const hasInvestigations = consultation.investigations && consultation.investigations.length > 0;
    const testItems = hasInvestigations ? consultation.investigations.filter(i => i.test).map(i => i.test) : [];
    const scanItems = hasInvestigations ? consultation.investigations.filter(i => i.scans).map(i => i.scans) : [];

    return (
        <div className="bg-surface rounded-lg border border-default shadow-sm overflow-hidden">
            <MobileSectionItem title={t("labTests")}>
                {testItems.length > 0 ? (
                    <ul className="list-disc list-inside space-y-1">
                        {testItems.map((item, idx) => <li key={idx} className="text-sm text-default break-words">{item}</li>)}
                    </ul>
                ) : <span className="text-sm text-secondary italic">-</span>}
            </MobileSectionItem>
            <div className="mx-4 border-t border-default" />
            <MobileSectionItem title={t("scansImaging")}>
                {scanItems.length > 0 ? (
                    <ul className="list-disc list-inside space-y-1">
                        {scanItems.map((item, idx) => <li key={idx} className="text-sm text-default break-words">{item}</li>)}
                    </ul>
                ) : <span className="text-sm text-secondary italic">-</span>}
            </MobileSectionItem>
        </div>
    );
}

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
