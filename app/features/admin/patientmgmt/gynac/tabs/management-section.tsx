import { DiagnosisView } from "./diagnosis-section";
import { usegyaneStore } from "../gynaecological-visit-form/context";
import {
    FormCard,
    FormCardSection,
    FormSectionHeader,
    FormSectionTitle,
    FormSectionContent,
} from "@/features/shared/components/card/form-card";
import { TextareaFormField } from "@/ui/components/textarea-field/textarea-form-field";
import { PrescriptionSection } from "../presciption/prescription-section";
import { useTranslation } from "react-i18next";
import { gynecologyNamespace, visitHistoryNamespace } from "@/i18n/namespaces";
import { FollowUpView } from "../followup/followp-form";
import { COMPLAINTS_MAX_LENGTH } from "@/domain/common/const/addanc-const";
import { lengthLimitingFormatter } from "@/ui/input-formatters";
// Section: Investigations and Prescription
export function InvestigationsView() {
    const store = usegyaneStore();
    const { t } = useTranslation([gynecologyNamespace, visitHistoryNamespace]);

    return (
        <FormCard>
            <FormCardSection>
                <FormSectionHeader>
                    <FormSectionTitle>{t("management.investigations.title")}</FormSectionTitle>
                </FormSectionHeader>
                <FormSectionContent className="p-4">
                    <div className="grid grid-cols-12 gap-6">
                        <TextareaFormField
                            id="input-lab-test"
                            className="col-span-12 md:col-span-4"
                            label={t("management.lab.test")}
                            field={store.formStore.labTest}
                            placeholder={t("enter.lab.tests.prescribed", { ns: visitHistoryNamespace })}
                            maxLength={COMPLAINTS_MAX_LENGTH}
                            showCharacterCount={true}
                            inputFormatters={[lengthLimitingFormatter(COMPLAINTS_MAX_LENGTH)]}
                        />
                        <TextareaFormField
                            id="input-scans"
                            className="col-span-12 md:col-span-4"
                            label={t("management.scans")}
                            field={store.formStore.scans}
                            placeholder={t("enter.scans.imaging", { ns: visitHistoryNamespace })}
                            maxLength={COMPLAINTS_MAX_LENGTH}
                            showCharacterCount={true}
                            inputFormatters={[lengthLimitingFormatter(COMPLAINTS_MAX_LENGTH)]}
                        />
                        <TextareaFormField
                            id="input-advice"
                            className="col-span-12 md:col-span-4"
                            label={t("management.remarks")}
                            field={store.advice}
                            placeholder="Enter Remarks"
                            maxLength={COMPLAINTS_MAX_LENGTH}
                            showCharacterCount={true}
                            inputFormatters={[lengthLimitingFormatter(COMPLAINTS_MAX_LENGTH)]}
                        />
                    </div>
                </FormSectionContent>
            </FormCardSection>
        </FormCard>
    );
}

// Section: Follow-up Details


export function ManagementSection() {
    const store = usegyaneStore();
    return (
        <div className="space-y-6">
            <DiagnosisView />
            <fieldset disabled={store.isReadOnly} className="contents">
                <InvestigationsView />
                <PrescriptionSection store={store.prescriptionStore} patientId={store.currentPatientId} />
                <FollowUpView />
            </fieldset>
        </div>
    );
}
