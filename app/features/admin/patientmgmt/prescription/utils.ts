import { z } from "zod";
import { MedicineDurationUnitOptions, MedicineIntakeTimingOptions } from "./models";


//#region Formatters
export function fmtPrescriptionDuration(duration: string | null, durationUnit: string | null): string {
    if (!duration || !durationUnit) {
        return "";
    }
    return `${duration} ${durationUnit}`;
}
//#endregion

//#region Transcription
const TIMING_VALUES = MedicineIntakeTimingOptions.map((o) => o.value) as [string, ...string[]];
const UNIT_VALUES = MedicineDurationUnitOptions.map((o) => o.value) as [string, ...string[]];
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

export function buildPrescriptionPrompt(): string {
    return `
Extract the prescription into this exact JSON structure:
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
//#endregion