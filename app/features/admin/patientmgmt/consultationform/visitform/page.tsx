import React from "react";
import { Observer } from "mobx-react-lite";
import { useConsultationFormStore } from "../context";
import { FormCardSection, FormSectionContent, FormSectionHeader, FormSectionTitle } from "@/features/shared/components/card/form-card";
import { useTranslation } from "react-i18next";
import { TextFormField } from "@/ui/components/text-field/text-form-field";
import { SelectFormField } from "@/ui/components/select-field/select-form-field";
import { TextareaFormField } from "@/ui/components/textarea-field/textarea-form-field";
import { DateFormField } from "@/ui/components/date-field/date-form-field";
import { PregnancyOutcomeDisplay } from "./pregnancy-outcome-display";
import { VisitType, VisitCategory } from "./constants";
import { MAX_500 } from "@/domain/common/const/textarea-const";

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
    const { t } = useTranslation("visithistory");

    return (
        <FormCardSection>
            <FormSectionHeader>
                <FormSectionTitle>{t("visit.info")}</FormSectionTitle>
            </FormSectionHeader>

            <FormSectionContent className="@container/vi">
                <div className="grid grid-cols-12 gap-4 p-4 @lg/vi:p-6">
                    <Observer>
                        {() => (
                            <>
                                <TextFormField
                                    id="input-visit-number"
                                    label={t("visit.number.label")}
                                    placeholder={t("enter.visit.number")}
                                    field={store.visitForm.visitNumber}
                                    required
                                    disabled
                                    className="col-span-12 @lg/vi:col-span-6 @3xl/vi:col-span-4"
                                />

                                <DateFormField
                                    id="input-visit-date"
                                    label={t("visit.date.label")}
                                    placeholder={t("select.visit.date")}
                                    field={store.visitForm.visitDate}
                                    className="col-span-12 @lg/vi:col-span-6 @3xl/vi:col-span-4"
                                    disabled={true}
                                />

                                <TextFormField
                                    id="input-visit-time"
                                    label={t("visit.time")}
                                    placeholder="HH:MM"
                                    field={store.visitForm.visitTime}
                                    type="text"
                                    className="col-span-12 @lg/vi:col-span-6 @3xl/vi:col-span-4"
                                    disabled
                                />
                                <TextFormField
                                    id="input-seen-by"
                                    label={t("seen.by.doctor")}
                                    placeholder={t("enter.doctor.name")}
                                    field={store.visitForm.seenBy}
                                    required
                                    disabled
                                    className="col-span-12 @lg/vi:col-span-6 @3xl/vi:col-span-4"
                                />
                                <SelectFormField
                                    id="input-visit-type"
                                    label={t("visit.type")}
                                    placeholder={t("select.visit.type")}
                                    field={store.visitForm.visitCategory as any}
                                    options={VisitCategory.values
                                        .filter(opt => {
                                            const outcome = (store.pregnancyData?.outCome || "").toLowerCase();
                                            const hasOutcome = outcome !== "";
                                            const isDelivered = outcome === "delivery";

                                            if (opt.value === "ANC") return !hasOutcome;
                                            if (opt.value === "PNC") return isDelivered;
                                            return true; // "Others" always available
                                        })
                                        .map(t => t.value)}
                                    optionValue={(value) => value}
                                    optionLabel={(value) => VisitCategory.values.find(t => t.value === value)?.label || value}
                                    required
                                    className="col-span-12 @lg/vi:col-span-6 @3xl/vi:col-span-4"
                                />

                                {(store.visitForm.visitCategory.value || "").toLowerCase() !== "others" && (
                                    <TextFormField
                                        id="input-status"
                                        label={t("status")}
                                        placeholder={t("autofilled")}
                                        field={store.visitForm.status}
                                        className="col-span-12 @lg/vi:col-span-6 @3xl/vi:col-span-4"
                                    />
                                )}


                                <SelectFormField
                                    id="input-visit-category"
                                    label={t("visit.category")}
                                    placeholder={t("select.visit.category")}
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
    const { t } = useTranslation("visithistory");

    return (
        <FormCardSection>
            <FormSectionHeader>
                <FormSectionTitle>{t("complaints.and.symptoms")}</FormSectionTitle>
            </FormSectionHeader>

            <FormSectionContent className="p-4 lg:p-6 @container">
                <div className="grid grid-cols-1 gap-4 @2xl:gap-6 @2xl:grid-cols-12">
                    <Observer>
                        {() => (
                            <>
                                <TextareaFormField
                                    id="input-chief-complaints"
                                    label={t("presenting.complaints")}
                                    placeholder={t("enter.chief.complaints")}
                                    field={store.visitForm.chiefComplaints}
                                    rows={4}
                                    className="@2xl:col-span-6"
                                    showCharacterCount={true}
                                    maxLength={MAX_500}

                                />

                                <TextareaFormField
                                    id="input-symptoms"
                                    label={t("symptoms")}
                                    placeholder={t("enter.symptoms")}
                                    field={store.visitForm.symptoms}
                                    rows={4}
                                    className="@2xl:col-span-6"
                                    showCharacterCount={true}
                                    maxLength={MAX_500}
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
    const { t } = useTranslation("visithistory");

    return (
        <FormCardSection>
            <FormSectionHeader>
                <FormSectionTitle>{t("clinical.assessment")}</FormSectionTitle>
            </FormSectionHeader>

            <FormSectionContent className="p-4 lg:p-6 @container">
                <div className="grid grid-cols-1 gap-4 @2xl:gap-6 @2xl:grid-cols-12">
                    <Observer>
                        {() => (
                            <>
                                <TextareaFormField
                                    id="input-diagnosis"
                                    label={t("diagnosis")}
                                    placeholder={t("enter.diagnosis")}
                                    field={store.visitForm.diagnosis}
                                    rows={4}
                                    className="@2xl:col-span-6"
                                    showCharacterCount={true}
                                    maxLength={MAX_500}
                                />

                                <TextareaFormField
                                    id="input-risks"
                                    label={t("risks")}
                                    placeholder={t("enter.risks")}
                                    field={store.visitForm.risks}
                                    rows={4}
                                    className="@2xl:col-span-6"
                                    showCharacterCount={true}
                                    maxLength={MAX_500}
                                />

                                <TextareaFormField
                                    id="input-plan-of-management"
                                    label={t("plan.of.management.label")}
                                    placeholder={t("enter.plan.of.management")}
                                    field={store.visitForm.planOfManagement}
                                    rows={4}
                                    className="@2xl:col-span-6"
                                    showCharacterCount={true}
                                    maxLength={MAX_500}
                                />

                                <div className="@2xl:col-span-6 space-y-2">
                                    <TextareaFormField
                                        id="input-doctor-notes"
                                        label={t("doctor.private.notes")}
                                        placeholder={t("enter.additional.observations")}
                                        field={store.visitForm.doctorNotes}
                                        rows={4}
                                        showCharacterCount={true}
                                        maxLength={MAX_500}
                                    />
                                    <label>{t("private.notes.warning")}</label>
                                </div>
                            </>
                        )}
                    </Observer>
                </div>
            </FormSectionContent>
        </FormCardSection>
    );
}
