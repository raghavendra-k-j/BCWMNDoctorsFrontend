import { logger } from "@/core/utils/logger";
import { getPrescriptionUpsertPolicy } from "@/domain/prescriptions/services/prescription-service";
import type { TranscribeResult } from "@/features/transcribe";
import { showApplyTranscriptionError, showApplyTranscriptionSuccess } from "@/features/transcribe/toast";
import { z } from "zod";
import { PrescriptionEditable } from "../models";

// Transcription
// Code Review: COMPLETED
export const PrescriptionTrascriptionItemSchema = z.object({
    medicineName: z.coerce.string().nullable().catch(null),
    dose: z.coerce.string().nullable().catch(null),
    frequency: z.string().nullable().catch(null),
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
Extract prescriptions into this exact JSON structure:
{
    "prescriptions": [
        {
            "medicineName": "string | null",
            "dose": "string | null",
            "frequency": "string | null (format: 1-0-1, 1-0-0, etc)"
        }
    ],
    "clearForm": boolean,
    "clearQueue": boolean
}
Rules:
- Always return an array, even for a single prescription
- Capitalize medicine names (e.g., "paracetamol" → "Paracetamol")
- Apply minor corrections if needed (e.g., fix spelling of medicine names)
- Leave unspecified or unclear values as null
- clearForm: true if "clear form" / "clear current" / "reset form" / "clear everything"
- clearQueue: true if "clear queue" / "clear all queue items" / "clear everything"
- Both default to false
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
                prescription.setFrequency(p.frequency ?? "");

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