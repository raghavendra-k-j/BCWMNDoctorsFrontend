import React from "react";
import { Observer } from "mobx-react-lite";
import { useConsultationFormStore } from "../context";
import { FormCardSection, FormSectionContent, FormSectionHeader, FormSectionTitle } from "@/features/shared/components/card/form-card";
import { TextareaFormField } from "@/ui/components/textarea-field/textarea-form-field";

export default function TestsScansSection() {
    const store = useConsultationFormStore();

    return (
        <FormCardSection>
            <FormSectionHeader>
                <FormSectionTitle>Tests & Scans</FormSectionTitle>
            </FormSectionHeader>

            <FormSectionContent className="grid grid-cols-1 lg:grid-cols-12 gap-4 p-4 lg:p-6">
                <Observer>
                    {() => (
                        <>
                            <TextareaFormField
                                id="input-lab-tests"
                                label="Lab Tests Prescribed"
                                placeholder="Enter lab tests prescribed"
                                field={store.labsScans.labTests}
                                rows={4}
                                className="lg:col-span-6"
                            />

                            <TextareaFormField
                                id="input-scans-imaging"
                                label="Scans/Imaging Prescribed"
                                placeholder="Enter scans/imaging prescribed"
                                field={store.labsScans.scansImaging}
                                rows={4}
                                className="lg:col-span-6"
                            />
                        </>
                    )}
                </Observer>
            </FormSectionContent>
        </FormCardSection>
    );
}
