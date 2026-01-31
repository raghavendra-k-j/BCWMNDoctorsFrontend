import React from "react";
import { Observer } from "mobx-react-lite";
import { DiagnosisView } from "./diagnosis-section";
import { toast } from "sonner";
import { usegyaneStore } from "../addeditgynac/context";
import {
    FormCard,
    FormCardSection,
    FormSectionHeader,
    FormSectionTitle,
    FormSectionContent,
} from "@/features/shared/components/card/form-card";
import { TextFormField } from "@/ui/components/text-field/text-form-field";
import { TextareaFormField } from "@/ui/components/textarea-field/textarea-form-field";
import { DateFormField } from "@/ui/components/date-field/date-form-field";
import { Field, FieldLabel } from "@/ui/components/field/field";
import { formatDate } from "@/core/utils/date-fmt";
import { PrescriptionSection } from "../presciption/prescription-section";
import { FollowUpOption } from "@/domain/common/models/gyanerecord";
import { useTranslation } from "react-i18next";
import { gynecologyNamespace } from "@/i18n/namespaces";
import { SquareTab, SquareTabList, SquareTabTrigger, SquareTabContent } from "@/ui/components/tabs/square-tabs";




// Section: Investigations and Prescription
export function InvestigationsView() {
    const store = usegyaneStore();
    const { t } = useTranslation(gynecologyNamespace);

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
                            placeholder="Enter lab tests ordered"
                        />
                        <TextareaFormField
                            id="input-scans"
                            className="col-span-12 md:col-span-4"
                            label={t("management.scans")}
                            field={store.formStore.scans}
                            placeholder="Enter scans ordered"
                        />
                        <TextareaFormField
                            id="input-advice"
                            className="col-span-12 md:col-span-4"
                            label={t("management.remarks")}
                            field={store.advice}
                            placeholder="Enter Remarks"
                        />
                    </div>
                </FormSectionContent>
            </FormCardSection>
        </FormCard>
    );
}

// Section: Follow-up Details
export function FollowUpView() {
    const store = usegyaneStore();
    const { t } = useTranslation(gynecologyNamespace);

    return (
        <FormCard>
            <FormCardSection>
                <FormSectionHeader>
                    <FormSectionTitle>{t("management.followup.title")}</FormSectionTitle>
                </FormSectionHeader>
                <FormSectionContent className="p-6">
                    <div className="space-y-6">
                        {/* Row 1: Follow-up Option Buttons */}
                        <div>
                            <div className="text-sm font-semibold  mb-4">{t("management.followup.option")}</div>
                            <Observer>
                                {() => (
                                    <div className="flex gap-3 flex-wrap">
                                        {FollowUpOption.values.map((option) => (
                                            <button
                                                key={option.value}
                                                type="button"
                                                onClick={(e) => {
                                                    e.preventDefault();
                                                    e.stopPropagation();
                                                    store.followUpOption.set(option.value);
                                                }}
                                                className={`px-4 py-2 rounded border transition-all ${store.followUpOption.value === option.value
                                                    ? "bg-green-600 text-white border-green-600 font-semibold"
                                                    : "bg-white  border-gray-300 hover:border-gray-400"
                                                    }`}
                                            >
                                                {option.label}
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </Observer>
                        </div>

                        {/* Row 1.5: Next Follow up Mode */}
                        <Observer>
                            {() => {
                                if (store.followUpOption.value !== "none") {
                                    return (
                                        <div className="flex flex-col gap-2">
                                            <div className="text-sm font-semibold text-gray-700">Next follow up Mode</div>
                                            <div className="flex items-center gap-4">
                                                <label className="flex items-center gap-2 cursor-pointer">
                                                    <input
                                                        type="radio"
                                                        name="nextVisitMode"
                                                        value="in_person"
                                                        checked={store.nextVisitMode.value === "in_person"}
                                                        onChange={() => store.nextVisitMode.set("in_person")}
                                                        className="w-4 h-4 text-green-600 focus:ring-green-500 border-gray-300"
                                                    />
                                                    <span className="text-sm text-gray-700">In-person</span>
                                                </label>
                                                <label className="flex items-center gap-2 cursor-pointer">
                                                    <input
                                                        type="radio"
                                                        name="nextVisitMode"
                                                        value="online"
                                                        checked={store.nextVisitMode.value === "online"}
                                                        onChange={() => store.nextVisitMode.set("online")}
                                                        className="w-4 h-4 text-green-600 focus:ring-green-500 border-gray-300"
                                                    />
                                                    <span className="text-sm text-gray-700">Online</span>
                                                </label>
                                            </div>
                                        </div>
                                    );
                                }
                                return null;
                            }}
                        </Observer>

                        {/* Row 2: Days/Weeks Input + Follow-up Date Display OR Specific Date */}
                        <Observer>
                            {() => {
                                if (store.followUpOption.value === "days" || store.followUpOption.value === "weeks") {
                                    return (
                                        <div className="grid grid-cols-12 gap-6">
                                            <TextFormField
                                                id="input-number-of-days"
                                                className="col-span-12 md:col-span-6"
                                                label={t("management.followup.days.number")}
                                                type="number"
                                                field={store.numberOfDays}
                                                placeholder={`Enter ${store.followUpOption.value === "days" ? "days" : "weeks"}`}
                                            />
                                            <Field className="col-span-12 md:col-span-6 gap-1">
                                                <FieldLabel htmlFor="follow-up-date-display">{t("management.followup.date")}</FieldLabel>
                                                <Observer>
                                                    {() => {
                                                        const followUpDate = store.followUpDate.value;
                                                        const dateStr = followUpDate
                                                            ? formatDate(followUpDate)
                                                            : "-";
                                                        return (
                                                            <div className="block w-full rounded-md border border-green-200 bg-green-50 px-3 py-2 text-sm text-green-800 font-medium min-h-[2.5rem] flex items-center">
                                                                {dateStr}
                                                            </div>
                                                        );
                                                    }}
                                                </Observer>
                                            </Field>
                                        </div>
                                    );
                                } else if (store.followUpOption.value === "specificDate") {
                                    return (
                                        <div className="grid grid-cols-12 gap-6">
                                            <DateFormField
                                                id="input-follow-up-date"
                                                className="col-span-12 md:col-span-6"
                                                label={t("management.followup.date")}
                                                field={store.followUpDate}
                                                placeholder="Select date"
                                            />
                                        </div>
                                    );
                                }
                                return null;
                            }}
                        </Observer>

                        {/* Row 3: Instructions for Next Visit */}
                        <Observer>
                            {() => {
                                if (store.followUpOption.value !== "none") {
                                    return (
                                        <TextareaFormField
                                            id="input-instructions-next-visit"
                                            className="col-span-12"
                                            label={t("management.instructions")}
                                            field={store.instructionsForNextVisit}
                                            placeholder="Any special instructions for the next visit..."
                                        />
                                    );
                                }
                                return null;
                            }}
                        </Observer>
                    </div>
                </FormSectionContent>
            </FormCardSection>
        </FormCard>
    );
}

export function ManagementSection() {
    const store = usegyaneStore();
    return (
        <div className="space-y-6">
            <DiagnosisView />
            <InvestigationsView />
            <PrescriptionSection store={store.prescriptionStore} />
            <FollowUpView />
        </div>
    );
}
