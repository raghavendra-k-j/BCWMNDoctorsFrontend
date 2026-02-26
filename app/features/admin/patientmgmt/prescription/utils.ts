import { getMedicineDurationUnitOptions, getMedicineIntakeTimingOptions } from "@/domain/prescriptions/services/prescription-service";
import { z } from "zod";

/**
 * Combines numerical duration with its temporal unit for presentation formatting.
 * Handles null values gracefully to support partial prescription data.
 */
export function fmtPrescriptionDuration(duration: string | null, durationUnit: string | null): string {
    if (!duration || !durationUnit) {
        return "";
    }
    return `${duration} ${durationUnit}`;
}

// Transcription
// Code Review: COMPLETED
const TIMING_VALUES = getMedicineIntakeTimingOptions().map((o) => o.value) as [string, ...string[]];
const UNIT_VALUES = getMedicineDurationUnitOptions().map((o) => o.value) as [string, ...string[]];
export const PrescriptionTranscriptionSchema = z.object({
    medicineName: z.coerce.string().nullable().catch(null),
    dose: z.coerce.string().nullable().catch(null),
    medicineTiming: z.enum(TIMING_VALUES).nullable().catch(null),
    frequency: z.string().regex(/^[\d-]+$/).nullable().catch(null),
    duration: z.object({
        value: z.coerce.string().nullable().catch(null),
        unit: z.enum(UNIT_VALUES).nullable().catch(null),
    }).nullable().catch(null),
    instructions: z.coerce.string().nullable().catch(null),
});

export type PrescriptionTranscribedData = z.infer<typeof PrescriptionTranscriptionSchema>;

/**
 * Constructs a rigid prompt template for the AI extraction service.
 * Enforces JSON output schema boundaries to ensure reliable deserialization.
 */
export function buildPrescriptionPrompt(): string {
    return `
Extracts prescription into this exact JSON structure:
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
Note:
- If any value is not specified or unclear leave it as null
`;
}
