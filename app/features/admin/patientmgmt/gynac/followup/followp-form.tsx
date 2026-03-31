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
import { CheckFormField } from "@/ui/components/check-field/check-form-field";
import { formatDate } from "@/core/utils/date-fmt";
import { FollowUpOption } from "@/domain/common/models/gyanerecord";
import { useTranslation } from "react-i18next";
import { gynecologyNamespace } from "@/i18n/namespaces";
import { Label } from "@/ui/components/label/label";
import { COMPLAINTS_MAX_LENGTH } from "@/domain/common/const/addanc-const";
import { digitsOnlyFormatter, lengthLimitingFormatter } from "@/ui/input-formatters";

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
                                                className={`px-4 py-2 rounded border transition-all cursor-pointer ${store.followUpUnit.value === option.value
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
                                                field={store.followUpValue}
                                                placeholder={`Enter ${store.followUpUnit.value === "days" ? "days" : "weeks"}`}
                                                required
                                                maxLength={store.followUpUnit.value === "weeks" ? 2 : 3}
                                                inputFormatters={[
                                                    digitsOnlyFormatter(),
                                                    lengthLimitingFormatter(store.followUpUnit.value === "weeks" ? 2 : 3)
                                                ]}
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
                                                required
                                            />
                                        </div>
                                    );
                                }
                                return null;
                            }}
                        </Observer>

                        {/* Row 1.5: Next Follow up Mode - UPDATED with inline prop */}
                        <Observer>
                            {() => {
                                if (store.followUpUnit.value !== "none") {
                                    return (
                                        <div className="flex flex-col gap-2">
                                            <Label >Next follow up Mode</Label>
                                            <div className="flex items-center gap-6">
                                                <CheckFormField
                                                    id="next-visit-in-person"
                                                    label="In-Person"
                                                    field={store.isInPerson}
                                                    inline
                                                />
                                                <CheckFormField
                                                    id="next-visit-online"
                                                    label="Online"
                                                    field={store.isOnline}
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
                                if (store.followUpUnit.value !== "none") {
                                    return (
                                        <TextareaFormField
                                            id="input-instructions-next-visit"
                                            className="col-span-12"
                                            label={t("management.instructions")}
                                            field={store.instructionsForNextVisit}
                                            placeholder="Any special instructions for the next visit..."
                                            maxLength={COMPLAINTS_MAX_LENGTH}
                                            showCharacterCount={true}
                                            inputFormatters={[lengthLimitingFormatter(COMPLAINTS_MAX_LENGTH)]}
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