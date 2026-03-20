// form.tsx - Reusable form components and transcription logic
import { DateFormField } from "@/ui/components/date-field/date-form-field";
import { SelectFormField } from "@/ui/components/select-field/select-form-field";
import { Observer } from "mobx-react-lite";
import { useCallback } from "react";
import { useTranslation } from "react-i18next";
import { AlertTriangle } from "lucide-react";
import { pregnancyNamespace } from "@/i18n/namespaces";
import { useCurrentPregnancyStore } from "./context";
import { MODE_OF_CONCEPTION_OPTIONS } from "./config";
import type { TranscribeResult } from "@/features/transcribe";
import { formatInputDateString } from "@/core/utils/date-input-format";

// ============================================================================
// TRANSCRIPTION PROMPT GENERATOR
// ============================================================================
import { PREGNANCY_OUTCOMES } from "@/domain/common/const/currentpregancy-const";
import { TextField } from "@/ui/components/text-field/text-field";

// ============================================================================
// TRANSCRIPTION PROMPT GENERATOR
// ============================================================================
export function generateCurrentPregnancyPrompt(): string {
    return `You are a medical transcription assistant. Extract structured current pregnancy data from the doctor's dictation.

Return ONLY a valid JSON object with the following fields (ONLY if mentioned in the dictation):
- lmpDate: string (Last Menstrual Period date in ISO format, e.g., "2024-01-15")
- eddDate: string (Expected Date of Delivery in ISO format, e.g., "2024-10-22")
- scanEddDate: string (Scan-based EDD in ISO format, e.g., "2024-10-25")
- modeOfConception: string (one of ["Nil", "Natural", "Barrier", "Cu-T", "IUD(Mirena)", "Implant", "Injectables", "OCP", "Sterilization"])
- pregnancyOutcome: string (one of ["Termination", "Miscarriage", "Delivery"])

Example: "Last menstrual period was January 15th 2024, expected delivery date October 22nd 2024, scan shows EDD October 25th, natural conception"
Response: {"lmpDate": "2024-01-15", "eddDate": "2024-10-22", "scanEddDate": "2024-10-25", "modeOfConception": "Natural"}

IMPORTANT: Return ONLY the JSON object. Dates should be in YYYY-MM-DD format.`;
}

// ============================================================================
// SHARED TRANSCRIPTION HANDLER HOOK
// ============================================================================
export function useTranscriptionHandler() {
    const store = useCurrentPregnancyStore();

    return useCallback((result: TranscribeResult) => {
        const text = result.data._text?.trim();
        if (!text) return;

        try {
            let jsonStr = text;
            const jsonMatch = text.match(/```(?:json)?\s*([\s\S]*?)```/);
            if (jsonMatch) {
                jsonStr = jsonMatch[1].trim();
            }

            const data = JSON.parse(jsonStr);
            console.log("Current Pregnancy Transcription Data:", data);

            // Parse and set LMP date
            if (data.lmpDate && store.lmpDate) {
                const lmpDate = new Date(data.lmpDate);
                if (!isNaN(lmpDate.getTime())) {
                    store.lmpDate.set(lmpDate);
                }
            }

            // Parse and set EDD date
            if (data.eddDate && store.eddDate) {
                const eddDate = new Date(data.eddDate);
                if (!isNaN(eddDate.getTime())) {
                    store.eddDate.set(eddDate);
                }
            }

            // Parse and set Scan EDD date
            if (data.scanEddDate && store.scanEddDate) {
                const scanEddDate = new Date(data.scanEddDate);
                if (!isNaN(scanEddDate.getTime())) {
                    store.scanEddDate.set(scanEddDate);
                }
            }

            // Set mode of conception (case-insensitive match)
            if (data.modeOfConception && store.modeOfConception) {
                const modeMatch = Array.from(MODE_OF_CONCEPTION_OPTIONS).find(
                    (option) => option.toLowerCase() === data.modeOfConception.toLowerCase()
                );
                if (modeMatch) {
                    store.modeOfConception.set(modeMatch);
                }
            }

            // Set pregnancy outcome
            if (data.pregnancyOutcome && store.pregnancyOutcome) {
                const outcomeMatch = Array.from(PREGNANCY_OUTCOMES).find(
                    (option) => option.toLowerCase() === data.pregnancyOutcome.toLowerCase()
                );
                if (outcomeMatch) {
                    store.pregnancyOutcome.set(outcomeMatch);
                }
            }

        } catch (e) {
            console.error('Failed to parse current pregnancy transcription:', e);
        }
    }, [store]);
}

// ============================================================================
// REUSABLE FORM FIELDS COMPONENT
// ============================================================================
interface PregnancyFormFieldsProps {
    idPrefix: string;
    disabled: boolean;
}

export function PregnancyFormFields({ idPrefix, disabled }: PregnancyFormFieldsProps) {
    const { t } = useTranslation([pregnancyNamespace]);
    const store = useCurrentPregnancyStore();

    return (
        <Observer>
            {() => (
                <div className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <DateFormField
                            id={`${idPrefix}-lmp-date`}
                            label={t("field_lmp_date_label")}
                            placeholder={t("field_lmp_date_placeholder")}
                            field={store.lmpDate}
                            disabled={disabled}
                            // required={store.lmpOrScanEddRequired}
                            max={formatInputDateString(new Date())}
                        />

                        <DateFormField
                            id={`${idPrefix}-edd-date`}
                            label={t("field_edd_date_label")}
                            placeholder={t("field_edd_date_placeholder")}
                            field={store.eddDate}
                            // disabled={disabled}
                            disabled={true}
                        />

                        <div className="flex flex-col gap-1">
                            <DateFormField
                                id={`${idPrefix}-scan-edd-date`}
                                label={t("field_scan_edd_date_label")}
                                placeholder={t("field_scan_edd_date_placeholder")}
                                field={store.scanEddDate}
                                disabled={disabled}
                            // required={store.lmpOrScanEddRequired}
                            />
                            <Observer>
                                {() => store.scanEddWarning ? (
                                    <p className="text-sm text-amber-500 font-normal mt-1 flex items-center gap-1">
                                        <AlertTriangle className="size-3" />
                                        {store.scanEddWarning}
                                    </p>
                                ) : null}
                            </Observer>
                        </div>

                        <TextField
                            id={`${idPrefix}-gestational-age`}
                            label="Gestational Age"
                            field={store.gestationalAge as any}
                            disabled={true}
                            placeholder="-"
                        />

                        <SelectFormField
                            id={`${idPrefix}-mode-of-conception`}
                            label="Mode of Conception"
                            placeholder="Select mode of conception..."
                            field={store.modeOfConception}
                            options={Array.from(MODE_OF_CONCEPTION_OPTIONS)}
                            optionValue={(option: string) => option}
                            optionLabel={(option: string) => option}
                            disabled={disabled}
                        />

                        <SelectFormField
                            id={`${idPrefix}-pregnancy-outcome`}
                            label="Pregnancy Outcome"
                            placeholder="Select outcome..."
                            field={store.pregnancyOutcome}
                            options={Array.from(PREGNANCY_OUTCOMES)}
                            optionValue={(option: string) => option}
                            optionLabel={(option: string) => option}
                            disabled={disabled}
                        />

                        {store.pregnancyOutcome.value && (
                            <DateFormField
                                id={`${idPrefix}-pregnancy-end-date`}
                                label={
                                    ["Delivery", "Termination", "Miscarriage"].includes(store.pregnancyOutcome.value) 
                                        ? `${store.pregnancyOutcome.value} Date` 
                                        : "Pregnancy End Date"
                                }
                                placeholder="Select end date..."
                                field={store.pregnancyEndDate}
                                disabled={disabled}
                                required
                                max={formatInputDateString(new Date())}
                            />
                        )}
                    </div>
                </div>
            )}
        </Observer>
    );
}
