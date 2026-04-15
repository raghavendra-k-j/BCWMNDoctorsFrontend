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
import { CheckFormField } from "@/ui/components/check-field/check-form-field";
import { Label } from "@/ui/components/label/label";
import { MAX_500 } from "@/domain/common/const/textarea-const";
import { digitsOnlyFormatter, lengthLimitingFormatter } from "@/ui/input-formatters";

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
        { value: "specificDate", label: t("specific.date") }
    ];

    return (
        <fieldset disabled={store.isReadOnly} className="contents">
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
                                                    store.nextAppointment.setFollowUpType(option.value);
                                                }}
                                                disabled={store.isReadOnly}
                                                className={`px-4 py-2 rounded border transition-all cursor-pointer ${store.nextAppointment.followUpType.value === option.value
                                                    ? "bg-green-600 text-white border-green-600 font-semibold"
                                                    : "bg-white border-gray-300 hover:border-gray-400"
                                                    } ${store.isReadOnly ? "cursor-not-allowed opacity-70" : ""}`}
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
                                                field={store.nextAppointment.followUpValue}
                                                placeholder={store.nextAppointment.followUpType.value === "days" ? t("enter.days") : t("enter.weeks")}
                                                required
                                                maxLength={store.nextAppointment.followUpType.value === "weeks" ? 2 : 3}
                                                inputFormatters={[
                                                    digitsOnlyFormatter(),
                                                    lengthLimitingFormatter(store.nextAppointment.followUpType.value === "weeks" ? 2 : 3)
                                                ]}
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
                                } else if (store.nextAppointment.followUpType.value === "specificDate") {
                                    return (
                                        <div className="grid grid-cols-12 gap-6">
                                            <DateFormField
                                                id="input-follow-up-date"
                                                className="col-span-12 md:col-span-6"
                                                label={t("follow.up.date")}
                                                field={store.nextAppointment.followUpDate}
                                                placeholder={t("select.date")}
                                                required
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
                                            <Label>{t("next.follow.up.mode")}</Label>
                                            <div className="flex items-center gap-6">
                                                <CheckFormField
                                                    id="next-visit-in-person"
                                                    label={t("in.person")}
                                                    field={store.nextAppointment.isInPerson}
                                                    inline
                                                />
                                                <CheckFormField
                                                    id="next-visit-online"
                                                    label={t("online")}
                                                    field={store.nextAppointment.isOnline}
                                                    inline
                                                />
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
                                            showCharacterCount={true}
                                            maxLength={MAX_500}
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
        </fieldset>
    );
}
