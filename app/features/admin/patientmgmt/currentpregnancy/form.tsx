// form.tsx - Reusable form components and transcription logic
import { DateFormField } from "@/ui/components/date-field/date-form-field";
import { SelectFormField } from "@/ui/components/select-field/select-form-field";
import { Observer } from "mobx-react-lite";
import { useCallback } from "react";
import { useTranslation } from "react-i18next";
import { AlertTriangle, Mic } from "lucide-react";
import { pregnancyNamespace } from "@/i18n/namespaces";
import { useCurrentPregnancyStore } from "./context";
import { MODE_OF_CONCEPTION_OPTIONS } from "./config";
import type { TranscribeResult } from "@/features/transcribe";
import { formatInputDateString } from "@/core/utils/date-input-format";
import { PREGNANCY_OUTCOMES } from "@/domain/common/const/currentpregancy-const";
import { TextField } from "@/ui/components/text-field/text-field";

// ============================================================================
// TRANSCRIPTION PROMPT GENERATOR
// ============================================================================

/**
 * Generates prompt for current pregnancy data extraction
 */
export function generateCurrentPregnancyPrompt(): string {
    return `You are a medical transcription assistant. Extract structured current pregnancy data from the doctor's dictation.

Return ONLY a valid JSON object with the following fields (ONLY if mentioned in the dictation):
- lmpDate: string (Last Menstrual Period date in ISO format, e.g., "2024-01-15")
- eddDate: string (Expected Date of Delivery in ISO format, e.g., "2024-10-22")
- scanEddDate: string (Scan-based EDD in ISO format, e.g., "2024-10-25")
- modeOfConception: string (one of ["Nil", "Natural", "Barrier", "Cu-T", "IUD(Mirena)", "Implant", "Injectables", "OCP", "Sterilization"])
- pregnancyOutcome: string (one of ["Termination", "Miscarriage", "Delivery"])
- pregnancyEndDate: string (The specific date of the termination, miscarriage, or delivery in ISO format, e.g., "2024-12-01")

Example: "LMP was Jan 15 2024, conception was natural. Patient had a miscarriage on March 20th."
Response: {"lmpDate": "2024-01-15", "modeOfConception": "Natural", "pregnancyOutcome": "Miscarriage", "pregnancyEndDate": "2024-03-20"}

Example: "EDD by scan is Oct 25 2024. Delivery occurred on Oct 22."
Response: {"scanEddDate": "2024-10-25", "pregnancyOutcome": "Delivery", "pregnancyEndDate": "2024-10-22"}

IMPORTANT: Return ONLY the JSON object. Dates should be in YYYY-MM-DD format.`;
}

/**
 * Generates prompt for pregnancy outcome date extraction
 * Handles miscarriage, termination, and delivery dates
 */
export function generatePregnancyOutcomeDatePrompt(outcomeType: string): string {
    return `You are a medical transcription assistant. Extract the date when the pregnancy ${outcomeType.toLowerCase()} occurred.

Return ONLY a valid JSON object with:
- pregnancyEndDate: string (Date in ISO format, e.g., "2024-10-22")

The date should be when the ${outcomeType.toLowerCase()} happened. Include only the date, nothing else.

Examples:
- "Patient had a miscarriage on October 22nd 2024" → {"pregnancyEndDate": "2024-10-22"}
- "Termination was done on March 15th 2024" → {"pregnancyEndDate": "2024-03-15"}
- "Delivered on December 1st 2024" → {"pregnancyEndDate": "2024-12-01"}

IMPORTANT: Return ONLY the JSON object. Date should be in YYYY-MM-DD format.`;
}

// ============================================================================
// SHARED TRANSCRIPTION HANDLERS
// ============================================================================

/**
 * Main transcription handler for current pregnancy data
 */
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

            // Parse and set pregnancy end date
            if (data.pregnancyEndDate && store.pregnancyEndDate) {
                const endDate = new Date(data.pregnancyEndDate);
                if (!isNaN(endDate.getTime())) {
                    store.pregnancyEndDate.set(endDate);
                }
            }

        } catch (e) {
            console.error('Failed to parse current pregnancy transcription:', e);
        }
    }, [store]);
}

/**
 * Specialized transcription handler for pregnancy outcome dates
 * Handles miscarriage, termination, and delivery dates
 */
export function usePregnancyOutcomeDateTranscriptionHandler() {
    const store = useCurrentPregnancyStore();

    return useCallback((result: TranscribeResult, outcomeType?: string) => {
        const text = result.data._text?.trim();
        if (!text) return;

        try {
            let jsonStr = text;
            const jsonMatch = text.match(/```(?:json)?\s*([\s\S]*?)```/);
            if (jsonMatch) {
                jsonStr = jsonMatch[1].trim();
            }

            const data = JSON.parse(jsonStr);
            console.log(`${outcomeType || 'Pregnancy'} Outcome Date Transcription Data:`, data);

            // Parse and set pregnancy end date
            if (data.pregnancyEndDate && store.pregnancyEndDate) {
                const endDate = new Date(data.pregnancyEndDate);
                if (!isNaN(endDate.getTime())) {
                    store.pregnancyEndDate.set(endDate);
                    console.log(`${outcomeType || 'Pregnancy'} end date set to:`, endDate);
                }
            }

        } catch (e) {
            console.error('Failed to parse pregnancy outcome date transcription:', e);
        }
    }, [store]);
}

// ============================================================================
// VOICE INPUT BUTTON COMPONENT
// ============================================================================

interface VoiceInputButtonProps {
    onClick: () => void;
    isLoading?: boolean;
    label?: string;
    className?: string;
}

export function VoiceInputButton({
    onClick,
    isLoading = false,
    label = "Voice Input",
    className = ""
}: VoiceInputButtonProps) {
    return (
        <button
            type="button"
            onClick={onClick}
            disabled={isLoading}
            className={`p-1 rounded-full hover:bg-slate-100 text-slate-400 hover:text-primary transition-colors ${className}`}
            title={label}
        >
            <Mic className={`size-3.5 ${isLoading ? 'animate-pulse text-primary' : ''}`} />
        </button>
    );
}

// ============================================================================
// REUSABLE FORM FIELDS COMPONENT
// ============================================================================

interface PregnancyFormFieldsProps {
    idPrefix: string;
    disabled: boolean;
    onVoiceInput?: (type: 'main' | 'outcome') => void;
    isVoiceLoading?: boolean;
}

export function PregnancyFormFields({
    idPrefix,
    disabled,
    onVoiceInput,
    isVoiceLoading = false
}: PregnancyFormFieldsProps) {
    const { t } = useTranslation([pregnancyNamespace]);
    const store = useCurrentPregnancyStore();

    return (
        <Observer>
            {() => (
                <div className="space-y-6">
                    {/* Main Pregnancy Information */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {/* LMP Date with Voice Input */}
                        <div className="flex flex-col gap-1">

                            <DateFormField
                                id={`${idPrefix}-lmp-date`}
                                label={t("field_lmp_date_label")}
                                placeholder={t("field_lmp_date_placeholder")}
                                field={store.lmpDate}
                                disabled={disabled}
                                max={formatInputDateString(new Date())}
                            />
                        </div>

                        {/* EDD Date (Auto-calculated) */}
                        <DateFormField
                            id={`${idPrefix}-edd-date`}
                            label={t("field_edd_date_label")}
                            placeholder={t("field_edd_date_placeholder")}
                            field={store.eddDate}
                            disabled={true}
                        />

                        {/* Scan EDD Date */}
                        <div className="flex flex-col gap-1">
                            <DateFormField
                                id={`${idPrefix}-scan-edd-date`}
                                label={t("field_scan_edd_date_label")}
                                placeholder={t("field_scan_edd_date_placeholder")}
                                field={store.scanEddDate}
                                disabled={disabled}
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

                        {/* Gestational Age (Auto-calculated) */}
                        <TextField
                            id={`${idPrefix}-gestational-age`}
                            label="Gestational Age"
                            field={store.gestationalAge as any}
                            disabled={true}
                            placeholder="-"
                        />

                        {/* Mode of Conception */}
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

                        {/* Pregnancy Outcome */}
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
                    </div>

                    {/* Pregnancy End Date (Conditional - shown when outcome selected) */}
                    {store.pregnancyOutcome.value && (
                        < >
                            <div className="flex flex-col gap-2">

                                <div className="grid grid-cols-1 md:grid-cols-2 ">
                                    <div className="flex flex-col">
                                        <DateFormField
                                            id={`${idPrefix}-pregnancy-end-date`}
                                            label={`Dictate ${store.pregnancyOutcome.value} date`}
                                            placeholder={`Select ${store.pregnancyOutcome.value?.toLowerCase()} date...`}
                                            field={store.pregnancyEndDate}
                                            disabled={disabled}
                                            required
                                            max={formatInputDateString(new Date())}
                                        />

                                        {/* Outcome-specific information - icon and text only, no background, below field */}
                                        <Observer>
                                            {() => {
                                                if (store.pregnancyOutcome.value === "Miscarriage") {
                                                    return (
                                                        <div className="flex items-center gap-2 mt-2">
                                                            <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0" />
                                                            <p className="text-sm text-amber-700">
                                                                Miscarriage date recorded for follow-up care
                                                            </p>
                                                        </div>
                                                    );
                                                }

                                                if (store.pregnancyOutcome.value === "Termination") {
                                                    return (
                                                        <div className="flex items-center gap-2 mt-2">
                                                            <AlertTriangle className="w-4 h-4 text-blue-600 flex-shrink-0" />
                                                            <p className="text-sm text-blue-700">
                                                                Termination date documented for medical record
                                                            </p>
                                                        </div>
                                                    );
                                                }

                                                if (store.pregnancyOutcome.value === "Delivery") {
                                                    return (
                                                        <div className="flex items-center gap-2 mt-2">
                                                            <AlertTriangle className="w-4 h-4 text-green-600 flex-shrink-0" />
                                                            <p className="text-sm text-green-700">
                                                                Delivery date recorded. Postpartum care details can be added.
                                                            </p>
                                                        </div>
                                                    );
                                                }

                                                return null;
                                            }}
                                        </Observer>
                                    </div>
                                </div>
                            </div>
                        </>
                    )}
                </div>
            )}
        </Observer>
    );
}