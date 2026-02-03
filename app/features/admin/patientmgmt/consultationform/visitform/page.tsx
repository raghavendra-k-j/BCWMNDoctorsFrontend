import React from "react";
import { Observer } from "mobx-react-lite";
import { useConsultationFormStore } from "../context";
import { FormCardSection, FormSectionContent, FormSectionHeader, FormSectionTitle } from "@/features/shared/components/card/form-card";
import { TextFormField } from "@/ui/components/text-field/text-form-field";
import { SelectFormField } from "@/ui/components/select-field/select-form-field";
import { TextareaFormField } from "@/ui/components/textarea-field/textarea-form-field";

// Visit Category Options
export class VisitType {
    constructor(public value: string, public label: string) { }

    static readonly FIRST_TIME = new VisitType("First-time", "First-time");
    static readonly FOLLOW_UP = new VisitType("Follow-up", "Follow-up");
    static readonly REPORTS_REVIEW = new VisitType("Reports review", "Reports review");
    static readonly TRIAGE = new VisitType("Triage", "Triage");

    static readonly values = [
        VisitType.FIRST_TIME,
        VisitType.FOLLOW_UP,
        VisitType.REPORTS_REVIEW,
        VisitType.TRIAGE
    ];
}

export default function VisitFormTab() {
    return (
        <>
            <VisitInformationSection />
            <PatientComplaintsSection />
            <ClinicalAssessmentSection />
        </>
    );
}

// Visit Information Section
function VisitInformationSection() {
    const store = useConsultationFormStore();

    return (
        <FormCardSection>
            <FormSectionHeader>
                <FormSectionTitle>Visit Information</FormSectionTitle>
            </FormSectionHeader>

            <FormSectionContent className="grid grid-cols-1 lg:grid-cols-12 gap-4 p-4 lg:p-6">
                <Observer>
                    {() => (
                        <>
                            <TextFormField
                                id="input-visit-number"
                                label="Visit Number"
                                placeholder="Enter visit number"
                                field={store.visitForm.visitNumber}
                                required
                                disabled
                                className="lg:col-span-4"
                            />

                            <SelectFormField
                                id="input-visit-type"
                                label="Visit Category "
                                placeholder="Select Visit Category "
                                field={store.visitForm.visitType as any}
                                options={VisitType.values.map(t => t.value)}
                                optionValue={(value) => value}
                                optionLabel={(value) => VisitType.values.find(t => t.value === value)?.label || value}
                                className="lg:col-span-4"
                            />

                            <TextFormField
                                id="input-seen-by"
                                label="Seen By (Doctor)"
                                placeholder="Enter doctor name"
                                field={store.visitForm.seenBy}
                                required
                                disabled
                                className="lg:col-span-4"
                            />
                        </>
                    )}
                </Observer>
            </FormSectionContent>
        </FormCardSection>
    );
}

// Patient Complaints & Symptoms Section
function PatientComplaintsSection() {
    const store = useConsultationFormStore();

    return (
        <FormCardSection>
            <FormSectionHeader>
                <FormSectionTitle>Patient Complaints & Symptoms</FormSectionTitle>
            </FormSectionHeader>

            <FormSectionContent className="grid grid-cols-1 lg:grid-cols-12 gap-4 p-4 lg:p-6">
                <Observer>
                    {() => (
                        <>
                            <TextareaFormField
                                id="input-chief-complaints"
                                label="Chief Complaints"
                                placeholder="Enter chief complaints"
                                field={store.visitForm.chiefComplaints}
                                rows={4}
                                className="lg:col-span-6"
                            />

                            <TextareaFormField
                                id="input-symptoms"
                                label="Symptoms"
                                placeholder="Enter symptoms"
                                field={store.visitForm.symptoms}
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

// Clinical Assessment Section
function ClinicalAssessmentSection() {
    const store = useConsultationFormStore();

    return (
        <FormCardSection>
            <FormSectionHeader>
                <FormSectionTitle>Clinical Assessment</FormSectionTitle>
            </FormSectionHeader>

            <FormSectionContent className="grid grid-cols-1 lg:grid-cols-12 gap-4 p-4 lg:p-6">
                <Observer>
                    {() => (
                        <>
                            <TextareaFormField
                                id="input-diagnosis"
                                label="Diagnosis"
                                placeholder="Enter diagnosis"
                                field={store.visitForm.diagnosis}
                                rows={4}
                                className="lg:col-span-6"
                            />

                            <TextareaFormField
                                id="input-risks"
                                label="Risks"
                                placeholder="Enter risks"
                                field={store.visitForm.risks}
                                rows={4}
                                className="lg:col-span-6"
                            />

                            <TextareaFormField
                                id="input-plan-of-management"
                                label="Plan of Management"
                                placeholder="Enter plan of management"
                                field={store.visitForm.planOfManagement}
                                rows={4}
                                className="lg:col-span-6"
                            />

                            <div className="lg:col-span-6 space-y-2">
                                <TextareaFormField
                                    id="input-doctor-notes"
                                    label="Doctor Private Notes"
                                    placeholder="Enter additional observations"
                                    field={store.visitForm.doctorNotes}
                                    rows={4}
                                />
                                <label>These will not be visible to the patient or printed</label>
                            </div>
                        </>
                    )}
                </Observer>
            </FormSectionContent>
        </FormCardSection>
    );
}
