import { z } from 'zod';

// ============ PRESCRIPTION API SCHEMA ============

export const PrescriptionApiSchema = z.object({
    createdAt: z.string().optional().nullable(),
    updatedAt: z.string().optional().nullable(),
    createdBy: z.number().optional().nullable(),
    updatedBy: z.number().optional().nullable(),
    presscriptionId: z.number().optional().nullable(), // Note: API has typo "presscription"
    branchId: z.number().optional().nullable(),
    doctorId: z.number().optional().nullable(),
    patientId: z.union([z.string(), z.number()]).optional().nullable().transform(val => val ? String(val) : undefined),
    visitId: z.number().optional().nullable(),
    noteId: z.number().optional().nullable(),
    medName: z.string().nullable().default("").transform(val => val ?? ""),
    dose: z.string().nullable().default("").transform(val => val ?? ""),
    frequency: z.string().nullable().default("").transform(val => val ?? ""),
    duration: z.string().nullable().default("").transform(val => val ?? ""),
    instructions: z.string().nullable().default("").transform(val => val ?? ""),
    url: z.string().optional().nullable(),
    medIntakeTiming: z.string().optional().nullable(),
    tableName: z.string().optional().nullable(),
}).transform(data => ({
    id: data.presscriptionId ?? undefined,
    patientId: data.patientId ?? undefined,
    doctorId: data.doctorId ?? undefined,
    noteId: data.noteId ?? undefined,
    visitDate: undefined,
    medName: data.medName,
    medIntakeTiming: data.medIntakeTiming ?? "",
    dose: data.dose,
    frequency: data.frequency,
    duration: data.duration,
    instructions: data.instructions,
    url: data.url ?? undefined,
}));

// ============ PRESCRIPTION MODELS ============

export const PrescriptionDataSchema = z.object({
    id: z.number().optional(),
    patientId: z.union([z.string(), z.number()]).optional().transform(val => val ? String(val) : undefined),
    doctorId: z.number().optional(),
    noteId: z.number().optional(),
    visitDate: z.string().optional().nullable(),
    medName: z.string().default(""),
    medIntakeTiming: z.string().optional().default(""),
    dose: z.string().default(""),
    frequency: z.string().default(""),
    duration: z.string().default(""),
    instructions: z.string().default(""),
    url: z.string().optional().nullable(),
    visitType: z.string().optional(),
});

export type PrescriptionData = z.infer<typeof PrescriptionDataSchema>;
