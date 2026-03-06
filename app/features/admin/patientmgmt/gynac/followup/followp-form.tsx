import { Observer } from "mobx-react-lite";
import { usegyaneStore } from "../gynaecological-visit-form/context";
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
import { FollowUpOption } from "@/domain/common/models/gyanerecord";
import { useTranslation } from "react-i18next";
import { gynecologyNamespace } from "@/i18n/namespaces";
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
                                                    store.setFollowUpUnit(option.value);
                                                }}
                                                className={`px-4 py-2 rounded border transition-all ${store.followUpUnit.value === option.value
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



                        {/* Row 2: Days/Weeks Input + Follow-up Date Display OR Specific Date */}
                        <Observer>
                            {() => {
                                if (store.followUpUnit.value === "days" || store.followUpUnit.value === "weeks") {
                                    return (
                                        <div className="grid grid-cols-12 gap-6">
                                            <TextFormField
                                                id="input-number-of-days"
                                                className="col-span-12 md:col-span-6"
                                                label={store.followUpUnit.value === "days" ? "Number of Days" : "Number of Weeks"}
                                                type="number"
                                                field={store.followUpValue}
                                                placeholder={`Enter ${store.followUpUnit.value === "days" ? "days" : "weeks"}`}
                                                required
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
                                } else if (store.followUpUnit.value === "specificDate") {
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
                        {/* Row 1.5: Next Follow up Mode */}
                        <Observer>
                            {() => {
                                if (store.followUpUnit.value !== "none") {
                                    return (
                                        <div className="flex flex-col gap-2">
                                            <div className="text-sm font-semibold text-gray-700">Next follow up Mode</div>
                                            <div className="flex items-center gap-4">
                                                <label className="flex items-center gap-2 cursor-pointer">
                                                    <input
                                                        type="radio"
                                                        name="nextVisitMode"
                                                        value="In-Person"
                                                        checked={store.nextVisitMode.value === "In-Person"}
                                                        onChange={() => store.nextVisitMode.set("In-Person")}
                                                        className="w-4 h-4 text-green-600 focus:ring-green-500 border-gray-300"
                                                    />
                                                    <span className="text-sm text-gray-700">In-Person</span>
                                                </label>
                                                <label className="flex items-center gap-2 cursor-pointer">
                                                    <input
                                                        type="radio"
                                                        name="nextVisitMode"
                                                        value="Online"
                                                        checked={store.nextVisitMode.value === "Online"}
                                                        onChange={() => store.nextVisitMode.set("Online")}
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
                        {/* Row 3: Instructions for Next Visit */}
                        <Observer>
                            {() => {
                                if (store.followUpUnit.value !== "none") {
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