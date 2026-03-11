import React from "react";
import { Observer } from "mobx-react-lite";
import { useConsultationFormStore } from "../context";
import { FormCardSection, FormSectionContent, FormSectionHeader, FormSectionTitle } from "@/features/shared/components/card/form-card";
import { useTranslation } from "react-i18next";
import { TextFormField } from "@/ui/components/text-field/text-form-field";
import { TextareaFormField } from "@/ui/components/textarea-field/textarea-form-field";
import { DateFormField } from "@/ui/components/date-field/date-form-field";
import { Field, FieldLabel } from "@/ui/components/field/field";
import { formatDate } from "@/core/utils/date-fmt";
import { DetailPanelCard } from "@/features/shared/components/card/detail-panel-card";

export default function FollowUpSection() {
    return (
        <DetailPanelCard>
            <FollowUpSectionContent />
        </DetailPanelCard>
    )
}

function FollowUpSectionContent() {
    const store = useConsultationFormStore();
    const { t } = useTranslation("visithistory");

    const followUpOptions = [
        { value: "none", label: t("no.follow.up.required") },
        { value: "days", label: t("days") },
        { value: "weeks", label: t("weeks") },
        { value: "specific.date", label: t("specific.date") }
    ];

    return (
        <FormCardSection>
            <FormSectionHeader>
                <FormSectionTitle>{t("follow.up")}</FormSectionTitle>
            </FormSectionHeader>

            <FormSectionContent className="p-6">
                <div className="space-y-6">
                    {/* Row 1: Follow-up Option Buttons */}
                    <div>
                        <div className="text-sm font-semibold mb-4">{t("follow.up.option")}</div>
                        <Observer>
                            {() => (
                                <div className="flex gap-3 flex-wrap">
                                    {followUpOptions.map((option) => (
                                        <button
                                            key={option.value}
                                            type="button"
                                            onClick={(e) => {
                                                e.preventDefault();
                                                e.stopPropagation();
                                                store.nextAppointment.followUpType.set(option.value);
                                                if (option.value === "none") {
                                                    store.nextAppointment.followUpValue.set("");
                                                    store.nextAppointment.followUpDate.set(null);
                                                }
                                            }}
                                            className={`px-4 py-2 rounded border transition-all ${store.nextAppointment.followUpType.value === option.value
                                                ? "bg-green-600 text-white border-green-600 font-semibold"
                                                : "bg-white border-gray-300 hover:border-gray-400"
                                                }`}
                                        >
                                            {option.label}
                                        </button>
                                    ))}
                                </div>
                            )}
                        </Observer>
                    </div>



                    {/* Row 2: Days/Weeks Input + Follow-up Date Display OR Specific Date */}
                    <Observer>
                        {() => {
                            if (store.nextAppointment.followUpType.value === "days" || store.nextAppointment.followUpType.value === "weeks") {
                                return (
                                    <div className="grid grid-cols-12 gap-6">
                                        <TextFormField
                                            id="input-number-of-days"
                                            className="col-span-12 md:col-span-6"
                                            label={t("number.of", { type: store.nextAppointment.followUpType.value === "days" ? t("days") : t("weeks") })}
                                            type="number"
                                            field={store.nextAppointment.followUpValue}
                                            placeholder={store.nextAppointment.followUpType.value === "days" ? t("enter.days") : t("enter.weeks")}
                                            required
                                        />
                                        <Field className="col-span-12 md:col-span-6 gap-1">
                                            <FieldLabel htmlFor="follow-up-date-display">{t("follow.up.date")}</FieldLabel>
                                            <Observer>
                                                {() => {
                                                    const followUpDate = store.nextAppointment.followUpDate.value;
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
                            } else if (store.nextAppointment.followUpType.value === "specific.date") {
                                return (
                                    <div className="grid grid-cols-12 gap-6">
                                        <DateFormField
                                            id="input-follow-up-date"
                                            className="col-span-12 md:col-span-6"
                                            label={t("follow.up.date")}
                                            field={store.nextAppointment.followUpDate}
                                            placeholder={t("select.date")}
                                        />
                                    </div>
                                );
                            }
                            return null;
                        }}
                    </Observer>
                    {/* Row 1.5: Next Follow up Mode */}
                    <Observer>
                        {() => {
                            if (store.nextAppointment.followUpType.value !== "none" && store.nextAppointment.followUpType.value !== "") {
                                return (
                                    <div className="flex flex-col gap-2">
                                        <div className="text-sm font-semibold text-gray-700">{t("next.follow.up.mode")}</div>
                                        <div className="flex items-center gap-4">
                                            <label className="flex items-center gap-2 cursor-pointer">
                                                <input
                                                    type="radio"
                                                    name="nextVisitMode"
                                                    value="In-Person"
                                                    checked={store.nextAppointment.nextVisitMode.value === "In-Person"}
                                                    onChange={() => store.nextAppointment.nextVisitMode.set("In-Person")}
                                                    className="w-4 h-4 text-green-600 focus:ring-green-500 border-gray-300"
                                                />
                                                <span className="text-sm text-gray-700">{t("in.person")}</span>
                                            </label>
                                            <label className="flex items-center gap-2 cursor-pointer">
                                                <input
                                                    type="radio"
                                                    name="nextVisitMode"
                                                    value="Online"
                                                    checked={store.nextAppointment.nextVisitMode.value === "Online"}
                                                    onChange={() => store.nextAppointment.nextVisitMode.set("Online")}
                                                    className="w-4 h-4 text-green-600 focus:ring-green-500 border-gray-300"
                                                />
                                                <span className="text-sm text-gray-700">{t("online")}</span>
                                            </label>
                                        </div>
                                    </div>
                                );
                            }
                            return null;
                        }}
                    </Observer>
                    {/* Row 3: Instructions for Next Visit */}
                    <Observer>
                        {() => {
                            if (store.nextAppointment.followUpType.value !== "none" && store.nextAppointment.followUpType.value !== "") {
                                return (
                                    <TextareaFormField
                                        id="input-instructions-next-visit"
                                        className="col-span-12"
                                        label={t("instructions.for.next.visit")}
                                        field={store.nextAppointment.instructionsForNextVisit}
                                        placeholder={t("instructions.placeholder")}
                                    />
                                );
                            }
                            return null;
                        }}
                    </Observer>
                </div>
            </FormSectionContent>
        </FormCardSection>
    );
}
