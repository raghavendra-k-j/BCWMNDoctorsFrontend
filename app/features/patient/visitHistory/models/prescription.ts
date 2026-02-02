import { z } from 'zod';

// ============ PRESCRIPTION API SCHEMA ============

export const PrescriptionApiSchema = z.object({
    presscriptionId: z.number().optional().nullable(),
    patientId: z.union([z.string(), z.number()]).optional().nullable(),
    doctorId: z.number().optional().nullable(),
    noteId: z.number().optional().nullable(),
    visitDate: z.string().optional().nullable(),
    medName: z.string().default(""),
    medIntakeTiming: z.string().nullable().optional(),
    meanTime: z.string().nullable().optional(),
    dose: z.string().default(""),
    frequency: z.string().default(""),
    duration: z.string().default(""),
    instructions: z.string().default(""),
    url: z.string().optional().nullable(),
}).transform(data => ({
    id: data.presscriptionId,
    patientId: String(data.patientId || ""),
    doctorId: data.doctorId,
    noteId: data.noteId,
    visitDate: data.visitDate,
    medName: data.medName,
    medIntakeTiming: data.meanTime || data.medIntakeTiming || "",
    dose: data.dose,
    frequency: data.frequency,
    duration: data.duration,
    instructions: data.instructions,
    url: data.url,
}));

// ============ PRESCRIPTION MODELS ============

export const PrescriptionDataSchema = z.object({
    id: z.number().optional().nullable(),
    patientId: z.union([z.string(), z.number()]).optional().nullable().transform(val => String(val ?? "")),
    doctorId: z.number().optional().nullable(),
    noteId: z.number().optional().nullable(),
    visitDate: z.string().optional().nullable(),
    medName: z.string().default(""),
    medIntakeTiming: z.string().optional().default(""),
    dose: z.string().default(""),
    frequency: z.string().default(""),
    duration: z.string().default(""),
    instructions: z.string().default(""),
    url: z.string().optional().nullable(),
});

export type PrescriptionData = z.infer<typeof PrescriptionDataSchema>;
