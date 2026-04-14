// form.tsx - Reusable form components and transcription logic
import { DateFormField } from "@/ui/components/date-field/date-form-field";
import { SelectFormField } from "@/ui/components/select-field/select-form-field";
export { SelectFormField };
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
/**
 * Generates prompt for current pregnancy data extraction
 */
export function generateCurrentPregnancyPrompt(): string {
    const conceptionOptions = Array.from(MODE_OF_CONCEPTION_OPTIONS).map(o => `"${o}"`).join(", ");

    return `You are a medical transcription assistant. Extract structured current pregnancy data from the doctor's dictation.

Return ONLY a valid JSON object with the following fields (ONLY if mentioned in the dictation):
- noVoiceDetected: boolean
- contentMismatch: boolean
- lmpDate: string (Last Menstrual Period date in ISO format, e.g., "2024-01-15")
- eddDate: string (Expected Date of Delivery in ISO format, e.g., "2024-10-22")
- scanEddDate: string (Scan-based EDD in ISO format, e.g., "2024-10-25")
- modeOfConception: string (one of [${conceptionOptions}])
- pregnancyOutcome: string (one of ["Termination", "Miscarriage", "Delivery"])
- pregnancyEndDate: string (The specific date of the termination, miscarriage, or delivery in ISO format, e.g., "2024-12-01")

Example: "LMP was Jan 15 2024, conception was spontaneous. Patient had a miscarriage on March 20th."
Response: {"noVoiceDetected": false, "contentMismatch": false, "lmpDate": "2024-01-15", "modeOfConception": "Spontaneous conception", "pregnancyOutcome": "Miscarriage", "pregnancyEndDate": "2024-03-20"}

Example: "EDD by scan is Oct 25 2024. Delivery occurred on Oct 22. This was an IVF pregnancy with fresh embryo transfer."
Response: {"noVoiceDetected": false, "contentMismatch": false, "scanEddDate": "2024-10-25", "modeOfConception": "IVF – Fresh embryo transfer", "pregnancyOutcome": "Delivery", "pregnancyEndDate": "2024-10-22"}

Always include "noVoiceDetected" and "contentMismatch" in the response object, even when both are false.

IMPORTANT: Return ONLY the JSON object. Dates should be in YYYY-MM-DD format.`;
}

/**
 * Generates prompt for pregnancy outcome date extraction
 */
export function generatePregnancyOutcomeDatePrompt(outcomeType: string): string {
    return `You are a medical transcription assistant. Extract the date when the pregnancy ${outcomeType.toLowerCase()} occurred.

Return ONLY a valid JSON object with:
- noVoiceDetected: boolean
- contentMismatch: boolean
- pregnancyEndDate: string (Date in ISO format, e.g., "2024-10-22")

The date should be when the ${outcomeType.toLowerCase()} happened. Include only the date, nothing else.

Examples:
- "Patient had a miscarriage on October 22nd 2024" -> {"noVoiceDetected": false, "contentMismatch": false, "pregnancyEndDate": "2024-10-22"}
- "Termination was done on March 15th 2024" -> {"noVoiceDetected": false, "contentMismatch": false, "pregnancyEndDate": "2024-03-15"}
- "Delivered on December 1st 2024" -> {"noVoiceDetected": false, "contentMismatch": false, "pregnancyEndDate": "2024-12-01"}

Always include "noVoiceDetected" and "contentMismatch" in the response object, even when both are false.

IMPORTANT: Return ONLY the JSON object. Date should be in YYYY-MM-DD format.`;
}

// ============================================================================
// SHARED TRANSCRIPTION HANDLERS
// ============================================================================

export function useTranscriptionHandler() {
    const store = useCurrentPregnancyStore();

    return useCallback((result: TranscribeResult) => {
        const data = result.data as {
            lmpDate?: string;
            eddDate?: string;
            scanEddDate?: string;
            modeOfConception?: string;
            pregnancyOutcome?: string;
            pregnancyEndDate?: string;
        };
        if (Object.keys(data).length === 0) return;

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
    }, [store]);
}

export function usePregnancyOutcomeDateTranscriptionHandler() {
    const store = useCurrentPregnancyStore();

    return useCallback((result: TranscribeResult, outcomeType?: string) => {
        const data = result.data as { pregnancyEndDate?: string };
        if (Object.keys(data).length === 0) return;
        console.log(`${outcomeType || 'Pregnancy'} Outcome Date Transcription Data:`, data);

        // Parse and set pregnancy end date
        if (data.pregnancyEndDate && store.pregnancyEndDate) {
            const endDate = new Date(data.pregnancyEndDate);
            if (!isNaN(endDate.getTime())) {
                store.pregnancyEndDate.set(endDate);
                console.log(`${outcomeType || 'Pregnancy'} end date set to:`, endDate);
            }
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
// PREGNANCY FORM FIELDS — PREGNANT STATUS
// ============================================================================

interface PregnantFieldsProps {
    idPrefix: string;
    disabled: boolean;
}

/**
 * Fields shown when status = "pregnant"
 * Shows: LMP, EDD (auto), Scan EDD, GA (recorded at date), current GA, Mode of Conception
 * Hides: Pregnancy Outcome, Pregnancy End Date
 */
import { formatDateShort } from "@/core/utils/date-fmt";
import { TextFormField } from "@/ui/components/text-field/text-form-field";
import { GestationalAgeInput, getGALabelForStatus, getEndDateLabelsForStatus } from "./component";

export function PregnantFields({ idPrefix, disabled }: PregnantFieldsProps) {
    const { t } = useTranslation([pregnancyNamespace]);
    const store = useCurrentPregnancyStore();

    return (
        <Observer>
            {() => {
                const recordedAt = store.gaRecordedAtDate;
                const recordedAtLabel = recordedAt
                    ? t("currentObs.gaRecordedAt", { date: formatDateShort(recordedAt) })
                    : t("currentObs.gaRecorded");

                return (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {/* LMP Date — max 42 weeks ago */}
                        <DateFormField
                            id={`${idPrefix}-lmp-date`}
                            label={t("field_lmp_date_label")}
                            placeholder={t("field_lmp_date_placeholder")}
                            field={store.lmpDate}
                            disabled={disabled}
                            required={store.lmpOrScanEddRequired}
                            max={formatInputDateString(new Date())}
                        // min={formatInputDateString(new Date(Date.now() - 42 * 7 * 24 * 60 * 60 * 1000))}
                        />

                        {/* EDD — auto-calculated, always disabled */}
                        <DateFormField
                            id={`${idPrefix}-edd-date`}
                            label={t("field_edd_date_label")}
                            placeholder={t("field_edd_date_placeholder")}
                            field={store.eddDate}
                            disabled={true}
                        />

                        {/* Scan EDD */}
                        <div className="flex flex-col gap-1">
                            <DateFormField
                                id={`${idPrefix}-scan-edd-date`}
                                label={t("field_scan_edd_date_label")}
                                placeholder={t("field_scan_edd_date_placeholder")}
                                field={store.scanEddDate}
                                disabled={disabled}
                                required={store.lmpOrScanEddRequired}
                            />
                            <Observer>
                                {() => store.scanEddWarning ? (
                                    <p className="text-sm text-warning-500 font-normal mt-1 flex items-center gap-1">
                                        <AlertTriangle className="size-3" />
                                        {store.scanEddWarning}
                                    </p>
                                ) : null}
                            </Observer>
                        </div>

                        {/* GA at recorded date (static snapshot) */}
                        <TextFormField
                            id={`${idPrefix}-gestational-age-recorded`}
                            label={recordedAtLabel}
                            field={store.gestationalAge as any}
                            disabled={true}
                            placeholder="-"
                        />

                        {/* Current GA — always live-calculated from TODAY's date*/}
                        <Observer>
                            {() => {
                                // ✅ NEVER falls back to stored/DB value.
                                // Returns null when pregnancy has ended (outcome selected).
                                const currentGA = store.currentGestationalAge;
                                return (
                                    <TextFormField
                                        id={`${idPrefix}-current-ga`}
                                        label={t("currentObs.currentGa")}
                                        field={{ value: currentGA ?? "", set: () => { } } as any}
                                        disabled={true}
                                        placeholder="-"
                                    />
                                );
                            }}
                        </Observer>

                        {/* Mode of Conception */}
                        <SelectFormField
                            id={`${idPrefix}-mode-of-conception`}
                            label={t("currentObs.modeOfConception")}
                            placeholder={t("currentObs.modeOfConceptionPlaceholder")}
                            field={store.modeOfConception}
                            options={Array.from(MODE_OF_CONCEPTION_OPTIONS)}
                            optionValue={(option: string) => option}
                            optionLabel={(option: string) => option}
                            disabled={disabled}
                        />

                        {/* Outcome Section — Only shown in edit mode (not in create or view) */}

                        {store.isEditing && (
                            <div className="md:col-span-2   ">

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <SelectFormField
                                        id={`${idPrefix}-pregnant-outcome`}
                                        label={t("field.PregnancyOutcome.Label")}
                                        placeholder={t("currentObs.pregnancyOutcomePlaceholder")}
                                        field={store.pregnancyOutcome}
                                        options={Array.from(PREGNANCY_OUTCOMES)}
                                        optionValue={(option: string) => option}
                                        optionLabel={(option: string) => option}
                                        disabled={disabled}

                                    />

                                    {/* Conditional Outcome Date — only shown when a valid clinical outcome is selected */}
                                    <Observer>
                                        {() => {
                                            const outcome = store.pregnancyOutcome.value;
                                            const isValidOutcome = outcome && outcome !== "Pregnant";

                                            return isValidOutcome ? (
                                                <DateFormField
                                                    id={`${idPrefix}-pregnant-outcome-date`}
                                                    label={`${outcome} Date`}
                                                    placeholder={`Select ${outcome.toLowerCase()} date...`}
                                                    field={store.pregnancyEndDate}
                                                    disabled={disabled}
                                                    required
                                                    max={formatInputDateString(new Date())}
                                                />
                                            ) : null;
                                        }}
                                    </Observer>
                                </div>
                            </div>

                        )
                        }
                    </div>
                );
            }}
        </Observer >
    );
}

// ============================================================================
// PNC / POST-TERMINATION / MISCARRIAGE FIELDS
// ============================================================================

interface PostPregnancyFieldsProps {
    idPrefix: string;
    disabled: boolean;
    status: "Mother (PNC)" | "Post-Termination" | "Miscarriage";
}

/**
 * Fields shown when status = "pnc" | "post-termination" | "miscarriage"
 * Required: Delivery Date / Termination Date / Miscarriage Date
 * Optional (not mandatory): LMP, EDD, Scan EDD, Mode of Conception
 * Gravida: N/A
 */
export function PostPregnancyFields({ idPrefix, disabled, status }: PostPregnancyFieldsProps) {
    const { t } = useTranslation([pregnancyNamespace]);
    const store = useCurrentPregnancyStore();

    const { label: endDateLabel, placeholder: endDatePlaceholder } = getEndDateLabelsForStatus(status);
    const gaLabel = getGALabelForStatus(status);

    return (
        <Observer>
            {() => (
                <div className="space-y-6">
                    {/* Required: End date */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="flex flex-col gap-1">
                            <DateFormField
                                id={`${idPrefix}-pregnancy-end-date`}
                                label={endDateLabel}
                                placeholder={endDatePlaceholder}
                                field={store.pregnancyEndDate}
                                disabled={disabled}
                                required
                                max={formatInputDateString(new Date())}
                            />
                        </div>

                        {/* GA at Outcome — reusable split input */}
                        <GestationalAgeInput
                            id={`${idPrefix}-ga`}
                            label={gaLabel}
                            field={store.gestationalAge}
                            disabled={disabled}
                            readOnly={store.isReadOnly}
                        />
                    </div>

                    {/* Optional fields */}
                    <div>
                        <p className="text-xs font-medium text-slate-400 uppercase tracking-wider mb-3">
                            Optional
                        </p>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <DateFormField
                                id={`${idPrefix}-lmp-date`}
                                label={t("field_lmp_date_label")}
                                placeholder={t("field_lmp_date_placeholder")}
                                field={store.lmpDate}
                                disabled={disabled}
                                max={formatInputDateString(new Date())}
                            />
                            <DateFormField
                                id={`${idPrefix}-edd-date`}
                                label={t("field_edd_date_label")}
                                placeholder={t("field_edd_date_placeholder")}
                                field={store.eddDate}
                                disabled={true}
                            />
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
                                        <p className="text-sm text-warning-500 font-normal mt-1 flex items-center gap-1">
                                            <AlertTriangle className="size-3" />
                                            {store.scanEddWarning}
                                        </p>
                                    ) : null}
                                </Observer>
                            </div>
                            <SelectFormField
                                id={`${idPrefix}-mode-of-conception`}
                                label={t("currentObs.modeOfConception")}
                                placeholder={t("currentObs.modeOfConceptionPlaceholder")}
                                field={store.modeOfConception}
                                options={Array.from(MODE_OF_CONCEPTION_OPTIONS)}
                                optionValue={(option: string) => option}
                                optionLabel={(option: string) => option}
                                disabled={disabled}
                            />
                        </div>
                    </div>


                </div>
            )}
        </Observer>
    );
}

// ============================================================================
// LEGACY COMBINED FORM FIELDS (kept for backward compatibility)
// ============================================================================

interface PregnancyFormFieldsProps {
    idPrefix: string;
    disabled: boolean;
    onVoiceInput?: (type: 'main' | 'outcome') => void;
    isVoiceLoading?: boolean;
}

/** @deprecated Use PregnantFields or PostPregnancyFields with PregnancyStatusForm instead */
export function PregnancyFormFields({
    idPrefix,
    disabled,
}: PregnancyFormFieldsProps) {
    const { t } = useTranslation([pregnancyNamespace]);
    const store = useCurrentPregnancyStore();

    return (
        <Observer>
            {() => (
                <div className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
                        <DateFormField
                            id={`${idPrefix}-edd-date`}
                            label={t("field_edd_date_label")}
                            placeholder={t("field_edd_date_placeholder")}
                            field={store.eddDate}
                            disabled={true}
                        />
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
                                    <p className="text-sm text-warning-500 font-normal mt-1 flex items-center gap-1">
                                        <AlertTriangle className="size-3" />
                                        {store.scanEddWarning}
                                    </p>
                                ) : null}
                            </Observer>
                        </div>
                        <TextFormField
                            id={`${idPrefix}-gestational-age`}
                            label="Gestational Age"
                            field={store.gestationalAge as any}
                            disabled={true}
                            placeholder="-"
                        />
                        <SelectFormField
                            id={`${idPrefix}-mode-of-conception`}
                            label={t("currentObs.modeOfConception")}
                            placeholder={t("currentObs.modeOfConceptionPlaceholder")}
                            field={store.modeOfConception}
                            options={Array.from(MODE_OF_CONCEPTION_OPTIONS)}
                            optionValue={(option: string) => option}
                            optionLabel={(option: string) => option}
                            disabled={disabled}
                        />
                        {store.isEditing && (
                            <SelectFormField
                                id={`${idPrefix}-pregnancy-outcome`}
                                label={t("field.PregnancyOutcome.Label")}
                                placeholder={t("currentObs.pregnancyOutcomePlaceholder")}
                                field={store.pregnancyOutcome}
                                options={Array.from(PREGNANCY_OUTCOMES)}
                                optionValue={(option: string) => option}
                                optionLabel={(option: string) => option}
                                disabled={disabled}
                            />
                        )}
                    </div>

                    {store.pregnancyOutcome.value && (
                        <div className="flex flex-col gap-2">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="flex flex-col">
                                    <DateFormField
                                        id={`${idPrefix}-pregnancy-end-date`}
                                        label={`${store.pregnancyOutcome.value} date`}
                                        placeholder={`Select ${store.pregnancyOutcome.value?.toLowerCase()} date...`}
                                        field={store.pregnancyEndDate}
                                        disabled={disabled}
                                        required
                                        max={formatInputDateString(new Date())}
                                    />
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            )}
        </Observer>
    );
}

