import React from "react";
import { Observer } from "mobx-react-lite";
import { useConsultationFormStore } from "../context";
import { FormCard, FormCardSection, FormSectionContent, FormSectionHeader, FormSectionSeparator, FormSectionTitle } from "@/features/shared/components/card/form-card";
import { useTranslation } from "react-i18next";
import { TextFormField } from "@/ui/components/text-field/text-form-field";
import { SelectFormField } from "@/ui/components/select-field/select-form-field";
import { TextareaFormField } from "@/ui/components/textarea-field/textarea-form-field";
import { DateFormField } from "@/ui/components/date-field/date-form-field";
import { VisitType, VisitCategory } from "./constants";
import { MAX_500 } from "@/domain/common/const/textarea-const";
import { runInAction } from "mobx";
import { ConsultationMode } from "@/domain/common/models/gyanerecord";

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
        <fieldset disabled={store.isReadOnly} className="contents">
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
                                    // className="col-span-5"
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
                                <Observer>
                                    {() => {
                                        if (store.isEditMode && store.visitForm.branchName.value) {
                                            return (
                                                <TextFormField
                                                    id="input-branch-name"
                                                    label="Branch"
                                                    className="col-span-12 @lg/vi:col-span-6 @3xl/vi:col-span-4"
                                                    field={store.visitForm.branchName as any}
                                                    disabled
                                                />
                                            );
                                        }

                                        return (
                                            <SelectFormField
                                                id="input-branch"
                                                label="Branch"
                                                placeholder="Select Branch"
                                                field={store.visitForm.branchName as any}
                                                options={store.branchStore.branchOptions.filter(opt => opt.isActive)}
                                                optionValue={(opt: any) => opt.branchId || opt}
                                                optionLabel={(opt: any) => opt.name || opt}
                                                required
                                                className="col-span-12 @lg/vi:col-span-6 @3xl/vi:col-span-4"
                                                onValueChange={(val: any) => {
                                                    const selected = store.branchStore.branchOptions.find((b) => b.branchId === val);
                                                    runInAction(() => {
                                                        store.visitForm.branch.set(selected ? parseInt(selected.branchId) : null);
                                                        store.visitForm.branchName.set(val);
                                                    });
                                                }}
                                                disabled={store.branchStore.isLoading || store.isReadOnly}
                                            />
                                        );
                                    }}
                                </Observer>
                                <SelectFormField
                                    id="input-consultation-mode"
                                    label="Consultation Mode"
                                    placeholder="Select Mode"
                                    field={store.visitForm.consultationMode as any}
                                    options={ConsultationMode.values.map(m => m.value)}
                                    optionValue={(value) => value}
                                    optionLabel={(value) => ConsultationMode.values.find(m => m.value === value)?.label || value}
                                    className="col-span-12 @lg/vi:col-span-6 @3xl/vi:col-span-4"
                                    disabled={store.isReadOnly}
                                    onValueChange={() => {
                                        runInAction(() => {
                                            store.visitForm.branch.set(null);
                                            store.visitForm.branchName.set("");
                                        });
                                    }}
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
                                    disabled={store.isReadOnly}
                                />

                                {(store.visitForm.visitCategory.value || "").toLowerCase() !== "others" && (
                                    <TextFormField
                                        id="input-status"
                                        label={(store.visitForm.visitCategory.value || "").toLowerCase() === "pnc" ? "Days from delivery" : t("status")}
                                        placeholder={t("autofilled")}
                                        disabled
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
                                    disabled={store.isReadOnly}
                                />
                            </>
                        )}
                    </Observer>
                </div>
            </FormSectionContent>
        </fieldset>
    );
}

// Patient Complaints & Symptoms Section
function PatientComplaintsSection() {
    const store = useConsultationFormStore();
    const { t } = useTranslation("visithistory");

    return (
        <fieldset disabled={store.isReadOnly} className="contents">
            <FormSectionSeparator />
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
        </fieldset>
    );
}

// Clinical Assessment Section
function ClinicalAssessmentSection() {
    const store = useConsultationFormStore();
    const { t } = useTranslation("visithistory");

    return (
        <FormCardSection>
            <fieldset disabled={store.isReadOnly} className="contents">
                <FormSectionSeparator />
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
            </fieldset>
        </FormCardSection>
    );
}
