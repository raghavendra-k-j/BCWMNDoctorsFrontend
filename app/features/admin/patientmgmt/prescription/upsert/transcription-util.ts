import { logger } from "@/core/utils/logger";
import { getMedicineDurationUnitOptions, getMedicineIntakeTimingOptions, getPrescriptionUpsertPolicy } from "@/domain/prescriptions/services/prescription-service";
import type { TranscribeResult } from "@/features/transcribe";
import { showApplyTranscriptionError, showApplyTranscriptionSuccess } from "@/features/transcribe/toast";
import { z } from "zod";
import type { MedicineDurationUnitOptions } from "../models";
import { PrescriptionEditable } from "../models";

/**
 * Formats prescription duration.
 * Code Review: COMPLETED
 */
export function fmtPrescriptionDuration(duration: string | null, durationUnit: MedicineDurationUnitOptions | null): string {
    if (!duration || !durationUnit) {
        return "";
    }
    return `${duration} ${durationUnit.label}`;
}

// Transcription
// Code Review: COMPLETED
const TIMING_VALUES = getMedicineIntakeTimingOptions().map((o) => o.value) as [string, ...string[]];
const UNIT_VALUES = getMedicineDurationUnitOptions().map((o) => o.value) as [string, ...string[]];

export const PrescriptionTrascriptionItemSchema = z.object({
    medicineName: z.coerce.string().nullable().catch(null),
    dose: z.coerce.string().nullable().catch(null),
    medicineTiming: z.enum(TIMING_VALUES).nullable().catch(null),
    frequency: z.string().nullable().catch(null),
    duration: z.object({
        value: z.coerce.string().nullable().catch(null),
        unit: z.enum(UNIT_VALUES).nullable().catch(null),
    }).nullable().catch(null),
    instructions: z.coerce.string().nullable().catch(null),
});

export const PrescriptionTranscriptionSchema = z.object({
    prescriptions: z.array(PrescriptionTrascriptionItemSchema).default([]),
    clearForm: z.boolean().default(false).catch(false),
    clearQueue: z.boolean().default(false).catch(false),
});

export type PrescriptionTranscription = z.infer<typeof PrescriptionTranscriptionSchema>;
export type PrescriptionTrascriptionItem = z.infer<typeof PrescriptionTrascriptionItemSchema>;

//#region Validation
export type PrescriptionValidationResult = {
    isValid: boolean;
    errors: Record<string, string>;
}

/**
 * Validates a prescription transcription item against the upsert policy.
 */
export function validatePrescriptionTranscriptionItem(
    item: PrescriptionTrascriptionItem
): PrescriptionValidationResult {
    const errors: Record<string, string> = {};
    const policy = getPrescriptionUpsertPolicy();

    // Medicine name - required
    if (!item.medicineName || item.medicineName.trim().length === 0) {
        errors.medicineName = "Medicine name is required";
    } else if (item.medicineName.length < policy.medicineNameMinLength) {
        errors.medicineName = `Medicine name must be at least ${policy.medicineNameMinLength} characters`;
    } else if (item.medicineName.length > policy.medicineNameMaxLength) {
        errors.medicineName = `Medicine name must be at most ${policy.medicineNameMaxLength} characters`;
    }

    // Dose - max length
    if (item.dose && item.dose.length > policy.doseMaxLength) {
        errors.dose = `Dose must be at most ${policy.doseMaxLength} characters`;
    }

    // Frequency - max length
    if (item.frequency && item.frequency.length > policy.frequencyMaxLength) {
        errors.frequency = `Frequency must be at most ${policy.frequencyMaxLength} characters`;
    }

    // Duration value - max length
    if (item.duration?.value && item.duration.value.length > policy.durationMaxLength) {
        errors.duration = `Duration must be at most ${policy.durationMaxLength} characters`;
    }

    // Instructions - max length
    if (item.instructions && item.instructions.length > policy.instructionsMaxLength) {
        errors.instructions = `Instructions must be at most ${policy.instructionsMaxLength} characters`;
    }

    return {
        isValid: Object.keys(errors).length === 0,
        errors
    };
}
//#endregion


/**
 * Parses transcription result and returns validated prescription data.
 * Code Review: COMPLETED
 */
export function parsePrescriptionTranscription(transcriptionResult: TranscribeResult): PrescriptionTranscription {
    const data = PrescriptionTranscriptionSchema.parse(transcriptionResult.data);
    return {
        prescriptions: data.prescriptions ?? [],
        clearForm: data.clearForm ?? false,
        clearQueue: data.clearQueue ?? false,
    };
}

/**
 * Constructs a prompt template for the AI extraction service.
 * Code Review: COMPLETED
 */
export function buildPrescriptionPrompt(): string {
    return `
Extract multiple prescriptions into this exact JSON structure:
{
    "prescriptions": [
        {
            "medicineName": "string | null",
            "dose": "string | null",
            "medicineTiming": "One of: ${TIMING_VALUES.join(", ")} | null",
            "frequency": "string | null(use format like 1-0-1, 1-0-0, etc)",
            "duration": {
                "value": "number | null",
                "unit": "One of: ${UNIT_VALUES.join(", ")} | null"
            },
            "instructions": "string | null"
        }
    ],
    "clearForm": "boolean - set to true if user wants to clear/reset the current form (e.g., 'clear form', 'reset', 'clear current', 'clear everything')",
    "clearQueue": "boolean - set to true if user wants to clear all queue items (e.g., 'clear queue', 'clear all queue items', 'clear everything')"
}
Note:
- Extract all prescriptions mentioned in the speech into the array
- If only one prescription is mentioned, still wrap it in the array
- If any value is not specified or unclear leave it as null, do not make assumptions
- Each prescription in the array should be a separate medication
- If user says "clear everything" or "clear all", set both clearForm and clearQueue to true
- If user says "clear form" or "clear current" or "reset form", set clearForm to true
- If user says "clear queue" or "clear all queue items", set clearQueue to true
- Default clearForm and clearQueue to false if not mentioned
`;
}



/**
 * Extracts structured JSON from voice logic and routes to valid form fields.
 * Code Review: COMPLETED
 */
export type ApplyPrescriptionTranscriptionDeps = {
    populateFormFromTranscription: (prescription: PrescriptionTrascriptionItem) => void;
    isCreateMode: boolean;
    addToQueue: (prescription: PrescriptionEditable, queueIndex: number | null) => number;
    markQueueItemInvalid: (queueIndex: number, errors: Record<string, string>) => void;
    clearForm: () => void;
    clearQueue: () => void;
};

/**
 * Extracts structured JSON from voice logic and routes to valid form fields.
 * Code Review: COMPLETED
 */
export function applyPrescriptionTranscription(
    transcriptionResult: TranscribeResult,
    deps: ApplyPrescriptionTranscriptionDeps
): void {
    try {
        const data = parsePrescriptionTranscription(transcriptionResult);
        const { prescriptions, clearForm, clearQueue } = data;

        // Handle clear actions first
        if (clearQueue) {
            deps.clearQueue();
        }
        if (clearForm) {
            deps.clearForm();
        }

        // If no prescriptions to process, return early
        if (prescriptions.length === 0) {
            // If only clear commands were given, that's fine - don't show error
            if (clearForm || clearQueue) {
                showApplyTranscriptionSuccess();
                return;
            }
            showApplyTranscriptionError(null, { message: "No prescriptions found in transcription" });
            return;
        }

        // Single prescription: populate form (existing behavior)
        if (prescriptions.length === 1) {
            deps.populateFormFromTranscription(prescriptions[0]);
            showApplyTranscriptionSuccess();
            return;
        }

        // Multiple prescriptions: add ALL to queue, validate, no auto-select
        if (deps.isCreateMode) {
            for (const p of prescriptions) {
                const validation = validatePrescriptionTranscriptionItem(p);

                const prescription = new PrescriptionEditable();
                prescription.setMedicineName(p.medicineName ?? "");
                prescription.setDose(p.dose ?? "");
                const intakeTimeOption = p.medicineTiming
                    ? getMedicineIntakeTimingOptions().find((opt) => opt.value === p.medicineTiming) ?? null
                    : null;
                prescription.setIntakeTime(intakeTimeOption);
                prescription.setFrequency(p.frequency ?? "");
                const duration = p.duration;
                if (duration?.value && duration?.unit) {
                    prescription.setDuration(duration.value);
                    const durationUnitOption = getMedicineDurationUnitOptions().find((opt) => opt.value === duration.unit) ?? null;
                    if (durationUnitOption) {
                        prescription.setDurationUnit(durationUnitOption);
                    }
                }
                prescription.setInstructions(p.instructions ?? "");

                const queueIndex = deps.addToQueue(prescription, null);

                // Mark as invalid if validation failed (but still added to queue)
                if (!validation.isValid) {
                    deps.markQueueItemInvalid(queueIndex, validation.errors);
                }
            }
            showApplyTranscriptionSuccess({ message: `Added ${prescriptions.length} prescriptions to queue` });
        } else {
            // In edit mode with multiple prescriptions, just populate form with first
            deps.populateFormFromTranscription(prescriptions[0]);
            showApplyTranscriptionSuccess();
        }
    }
    catch (e) {
        logger.error("Apply Prescription Transcription", e);
        showApplyTranscriptionError(e);
    }
}