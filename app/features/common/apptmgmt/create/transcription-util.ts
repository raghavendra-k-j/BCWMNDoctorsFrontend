import { logger } from "@/core/utils/logger";
import type { TranscribeResult } from "@/features/transcribe";
import { showApplyTranscriptionError, showApplyTranscriptionSuccess } from "@/features/transcribe/toast";
import { z } from "zod";

import type { ApptType } from "@/domain/common/models/appt-type";
import type { ClinicalCategory } from "@/domain/common/models/clinical-category";
import { CONSULTATION_MODE_VALUES, ConsultationMode } from "@/domain/common/models/consulation-mode";

//#region Prompt
/**
 * Constructs a prompt for the AI extraction service.
 * Code Review: COMPLETED
 */
export function buildConsultationDetailsPrompt(options: {
    clinicalCategories: ClinicalCategory[];
    apptTypes: ApptType[];
}): string {
    const clinicalCategoriesList = options.clinicalCategories.map(c => `${c.name} (${c.clinicalCategoryId})`).join(", ");
    const apptTypesList = options.apptTypes.map(a => `${a.name} (${a.apptTypeId})`).join(", ");
    const consultationModesList = ConsultationMode.list.map(m => `${m.label} (${m.value})`).join(", ");

    return `
Extract consultation details into this exact JSON structure:
{
    "clinicalCategoryId": "string | null (match one of: ${clinicalCategoriesList}) | null",
    "apptTypeId": "string | null (match one of: ${apptTypesList}) | null",
    "consultationModeValue": "string | null (match one of: ${consultationModesList}) | null",
    "reason": "string | null",
    "symptoms": "string | null",
    "fee": "string | null",
    "hasMedicalReports": "boolean | null",
    "clearForm": "boolean | null"
}
Note:
- Extract all fields mentioned in the speech
- If any value is not specified or unclear, leave it as null, do not make assumptions
- Default clearForm to false if not mentioned
- If user says "clear form" or "reset", set clearForm to true
`;
}
//#endregion

//#region Transcription Response Schema
// Code Review: COMPLETED
export const ConsultationDetailsTranscriptionSchema = z.object({
    clinicalCategoryId: z.coerce.string().nullable().catch(null),
    apptTypeId: z.coerce.string().nullable().catch(null),
    consultationModeValue: z.enum(CONSULTATION_MODE_VALUES).nullable().catch(null),
    reason: z.coerce.string().nullable().catch(null),
    symptoms: z.coerce.string().nullable().catch(null),
    fee: z.coerce.string().nullable().catch(null),
    hasMedicalReports: z.boolean().nullable().catch(null),
    clearForm: z.boolean().default(false).catch(false),
});
export type ConsultationDetailsTranscription = z.infer<typeof ConsultationDetailsTranscriptionSchema>;
//#endregion


//#region Apply Transcription
/**
 * Extracts structured JSON from voice logic and routes to valid form fields.
 * Code Review: COMPLETED
 */
export type ApplyConsultationDetailsTranscriptionDeps = {
    populateFormFromTranscription: (consultation: ConsultationDetailsTranscription) => void;
    clearForm: () => void;
    clinicalCategories: ClinicalCategory[];
    apptTypes: ApptType[];
    consultationModes: ConsultationMode[];
};
//#endregion

//#region Apply Transcription
/**
 * Extracts structured JSON from voice logic and routes to valid form fields.
 * Code Review: COMPLETED
 */
export function applyConsultationDetailsTranscription(
    transcriptionResult: TranscribeResult,
    deps: ApplyConsultationDetailsTranscriptionDeps
): void {
    try {
        const data = ConsultationDetailsTranscriptionSchema.parse(transcriptionResult);
        // Handle clear command first
        if (data.clearForm) {
            deps.clearForm();
        }
        // Validate that returned IDs exist in the available options
        if (data.clinicalCategoryId) {
            const category = deps.clinicalCategories.find(c => c.clinicalCategoryId === data.clinicalCategoryId);
            if (!category) {
                data.clinicalCategoryId = null;
            }
        }
        if (data.apptTypeId) {
            const type = deps.apptTypes.find(t => t.apptTypeId === data.apptTypeId);
            if (!type) {
                data.apptTypeId = null;
            }
        }
        if (data.consultationModeValue) {
            const mode = deps.consultationModes.find(m => m.value === data.consultationModeValue);
            if (!mode) {
                data.consultationModeValue = null;
            }
        }
        deps.populateFormFromTranscription(data);
        showApplyTranscriptionSuccess();
    }
    catch (e) {
        logger.error("Apply Consultation Details Transcription", e);
        showApplyTranscriptionError(e);
    }
}