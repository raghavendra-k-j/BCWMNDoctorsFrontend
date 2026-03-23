import React from "react";
import { Observer } from "mobx-react-lite";
import { useConsultationFormStore } from "../context";
import { FormCardSection, FormSectionContent, FormSectionHeader, FormSectionTitle } from "@/features/shared/components/card/form-card";
import { TextareaFormField } from "@/ui/components/textarea-field/textarea-form-field";
import { MAX_500 } from "@/domain/common/const/textarea-const";

export default function TestsScansSection() {
    const store = useConsultationFormStore();

    return (
        <FormCardSection>
            <FormSectionHeader>
                <FormSectionTitle>Tests & Scans</FormSectionTitle>
            </FormSectionHeader>

            <FormSectionContent className="p-4 lg:p-6 @container">
                <div className="grid grid-cols-1 gap-4 @md:grid-cols-12 @2xl:gap-6">
                    <Observer>
                        {() => (
                            <>
                                <TextareaFormField
                                    id="input-lab-tests"
                                    label="Lab Tests Prescribed"
                                    placeholder="Enter lab tests prescribed"
                                    field={store.labsScans.labTests}
                                    rows={4}
                                    showCharacterCount={true}
                                    maxLength={MAX_500}
                                    className="@md:col-span-6"
                                />

                                <TextareaFormField
                                    id="input-scans-imaging"
                                    label="Scans/Imaging Prescribed"
                                    placeholder="Enter scans/imaging prescribed"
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
        </FormCardSection>
    );
}
