import React from "react";
import type { ConsultationRecord } from "../model";
import { FormCardSection, FormSectionHeader, FormSectionTitle, FormSectionContent } from "@/features/shared/components/card/form-card";
import { FormDataItem } from "@/features/shared/components/form/form-data-item";

export function TestsScansView({ consultation, t }: { consultation: ConsultationRecord, t: any }) {
    const hasInvestigations = consultation.investigations && consultation.investigations.length > 0;

    const renderValue = (text: string | null | undefined) => {
        if (!text) return "-";
        return text.trim() || "-";
    };

    const testItems = hasInvestigations ? consultation.investigations.map(inv => inv.test).join(', ') : "";
    const scanItems = hasInvestigations ? consultation.investigations.map(inv => inv.scans).join(', ') : "";

    return (
        <FormCardSection>
            <FormSectionHeader>
                <FormSectionTitle className="text-sm sm:text-base">{t("testsScans")}</FormSectionTitle>
            </FormSectionHeader>
            <FormSectionContent className="grid grid-cols-1 lg:grid-cols-2 gap-3 sm:gap-4 p-3 sm:p-4 lg:p-6">
                <FormDataItem
                    label={t("labTests")}
                    value={renderValue(testItems)}
                    className="text-sm"
                />
                <FormDataItem
                    label={t("scansImaging")}
                    value={renderValue(scanItems)}
                    className="text-sm"
                />
            </FormSectionContent>
        </FormCardSection>
    );
}
