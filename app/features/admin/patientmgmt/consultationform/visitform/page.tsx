import React from "react";
import { Observer } from "mobx-react-lite";
import { useConsultationFormStore } from "../context";
import { FormCardSection, FormSectionContent, FormSectionHeader, FormSectionTitle } from "@/features/shared/components/card/form-card";
import { TextFormField } from "@/ui/components/text-field/text-form-field";
import { SelectFormField } from "@/ui/components/select-field/select-form-field";
import { TextareaFormField } from "@/ui/components/textarea-field/textarea-form-field";
import { DateFormField } from "@/ui/components/date-field/date-form-field";
import { PregnancyOutcomeDisplay } from "./pregnancy-outcome-display";
import { VisitType, VisitCategory } from "./constants";

export default function VisitFormTab() {
    return (
        <>
            <VisitInformationSection />
            <PatientComplaintsSection />
            <ClinicalAssessmentSection />
        </>
    );
}




function VisitInformationSection() {
    const store = useConsultationFormStore();
console.log(store.visitForm.status,"check");
    return (
        <FormCardSection>
            <FormSectionHeader>
                <FormSectionTitle>Visit Information</FormSectionTitle>
            </FormSectionHeader>

            <FormSectionContent className="@container/vi">
                <div className="grid grid-cols-12 gap-4 p-4 @lg/vi:p-6">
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
                                    className="col-span-12 @lg/vi:col-span-6 @3xl/vi:col-span-4"
                                />

                                <DateFormField
                                    id="input-visit-date"
                                    label="Visit Date"
                                    placeholder="Select visit date"
                                    field={store.visitForm.visitDate}
                                    className="col-span-12 @lg/vi:col-span-6 @3xl/vi:col-span-4"
                                    disabled={true}
                                />

                                <TextFormField
                                    id="input-visit-time"
                                    label="Visit Time"
                                    placeholder="HH:MM"
                                    field={store.visitForm.visitTime}
                                    type="text"
                                    className="col-span-12 @lg/vi:col-span-6 @3xl/vi:col-span-4"
                                    disabled
                                />
                                <TextFormField
                                    id="input-seen-by"
                                    label="Seen By (Doctor)"
                                    placeholder="Enter doctor name"
                                    field={store.visitForm.seenBy}
                                    required
                                    disabled
                                    className="col-span-12 @lg/vi:col-span-6 @3xl/vi:col-span-4"
                                />
                                <SelectFormField
                                    id="input-visit-type"
                                    label="Visit Type"
                                    placeholder="Select Visit Type"
                                    field={store.visitForm.visitCategory as any}
                                    options={VisitCategory.values.map(t => t.value)}
                                    optionValue={(value) => value}
                                    optionLabel={(value) => VisitCategory.values.find(t => t.value === value)?.label || value}
                                    required
                                    className="col-span-12 @lg/vi:col-span-6 @3xl/vi:col-span-4"
                                />

                                {store.visitForm.shouldShowStatusField && (
                                    <TextFormField
                                            id="input-status"
                                            label="Status"
                                            placeholder="Auto-filled"
                                            disabled  
                                            field={store.visitForm.status}
                                            className="col-span-12 @lg/vi:col-span-6 @3xl/vi:col-span-4"
                                    />
                                )}

                                <SelectFormField
                                    id="input-visit-category"
                                    label="Visit Category"
                                    placeholder="Select Visit Category"
                                    field={store.visitForm.visitType as any}
                                    options={VisitType.values.map(t => t.value)}
                                    optionValue={(value) => value}
                                    optionLabel={(value) => VisitType.values.find(t => t.value === value)?.label || value}
                                    className="col-span-12 @lg/vi:col-span-6 @3xl/vi:col-span-4"
                                />



                                {/* Pregnancy Outcome Information (if applicable) - in same row */}
                                {store.currentPatientId && (
                                    <PregnancyOutcomeDisplay patientId={store.currentPatientId} />
                                )}
                            </>
                        )}
                    </Observer>
                </div>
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

            <FormSectionContent className="p-4 lg:p-6 @container">
                <div className="grid grid-cols-1 gap-4 @2xl:gap-6 @2xl:grid-cols-12">
                    <Observer>
                        {() => (
                            <>
                                <TextareaFormField
                                    id="input-chief-complaints"
                                    label="Presenting Complaints"
                                    placeholder="Enter chief complaints"
                                    field={store.visitForm.chiefComplaints}
                                    rows={4}
                                    className="@2xl:col-span-6"
                                />

                                <TextareaFormField
                                    id="input-symptoms"
                                    label="Symptoms"
                                    placeholder="Enter symptoms"
                                    field={store.visitForm.symptoms}
                                    rows={4}
                                    className="@2xl:col-span-6"
                                />
                            </>
                        )}
                    </Observer>
                </div>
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

            <FormSectionContent className="p-4 lg:p-6 @container">
                <div className="grid grid-cols-1 gap-4 @2xl:gap-6 @2xl:grid-cols-12">
                    <Observer>
                        {() => (
                            <>
                                <TextareaFormField
                                    id="input-diagnosis"
                                    label="Diagnosis"
                                    placeholder="Enter diagnosis"
                                    field={store.visitForm.diagnosis}
                                    rows={4}
                                    className="@2xl:col-span-6"
                                />

                                <TextareaFormField
                                    id="input-risks"
                                    label="Risks"
                                    placeholder="Enter risks"
                                    field={store.visitForm.risks}
                                    rows={4}
                                    className="@2xl:col-span-6"
                                />

                                <TextareaFormField
                                    id="input-plan-of-management"
                                    label="Plan of Management"
                                    placeholder="Enter plan of management"
                                    field={store.visitForm.planOfManagement}
                                    rows={4}
                                    className="@2xl:col-span-6"
                                />

                                <div className="@2xl:col-span-6 space-y-2">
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
                </div>
            </FormSectionContent>
        </FormCardSection>
    );
}
