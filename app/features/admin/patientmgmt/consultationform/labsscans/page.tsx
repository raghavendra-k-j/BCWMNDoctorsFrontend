import React from "react";
import { Observer } from "mobx-react-lite";
import { useConsultationFormStore } from "../context";
import { FormCardSection, FormSectionContent, FormSectionHeader, FormSectionTitle } from "@/features/shared/components/card/form-card";
import { TextareaFormField } from "@/ui/components/textarea-field/textarea-form-field";
import { MAX_500 } from "@/domain/common/const/textarea-const";
import { useTranslation } from "react-i18next";
import { visitHistoryNamespace } from "@/i18n/namespaces";

export default function TestsScansSection() {
    const store = useConsultationFormStore();
    const { t } = useTranslation(visitHistoryNamespace);

    return (
        <FormCardSection>
            <fieldset disabled={store.isReadOnly} className="contents">
                <FormSectionHeader>
                    <FormSectionTitle>{t("tests.scans")}</FormSectionTitle>
                </FormSectionHeader>

                <FormSectionContent className="p-4 lg:p-6 @container">
                    <div className="grid grid-cols-1 gap-4 @md:grid-cols-12 @2xl:gap-6">
                        <Observer>
                            {() => (
                                <>
                                    <TextareaFormField
                                        id="input-lab-tests"
                                        label={t("lab.tests")}
                                        placeholder={t("enter.lab.tests.prescribed")}
                                        field={store.labsScans.labTests}
                                        rows={4}
                                        showCharacterCount={true}
                                        maxLength={MAX_500}
                                        className="@md:col-span-6"
                                    />

                                    <TextareaFormField
                                        id="input-scans-imaging"
                                        label={t("scans.imaging")}
                                        placeholder={t("enter.scans.imaging")}
                                        field={store.labsScans.scansImaging}
                                        rows={4}
                                        showCharacterCount={true}
                                        maxLength={MAX_500}
                                        className="@md:col-span-6"
                                    />
                                </>
                            )}
                        </Observer>
                    </div>
                </FormSectionContent>
            </fieldset>
        </FormCardSection>
    );
}
