import { z } from "zod";

export const CurrentMedicationSchema = z.object({
    id: z.number().optional(),
    patientId: z.string(),
    medicineName: z.string(),
    dose: z.string(),
    medIntakeTiming: z.string().optional().default(""), 
    frequency: z.string().optional().default(""),
    duration: z.string().optional().default(""),
    instructions: z.string().optional().default("")
});

export type CurrentMedication = z.infer<typeof CurrentMedicationSchema>;

