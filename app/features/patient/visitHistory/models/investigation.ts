import { z } from 'zod';

// ============ INVESTIGATION API SCHEMA ============

export const InvestigationApiSchema = z.object({
    investigationId: z.number().optional().nullable(),
    patientId: z.union([z.string(), z.number()]).optional().nullable(),
    doctorId: z.number().optional().nullable(),
    noteId: z.number().optional().nullable(),
    prescribedAt: z.string().optional().nullable(),
    test: z.string().default(""),
    scans: z.string().default(""),
    doctorPresUrl: z.string().optional().nullable(),
    testUpdatedStatus: z.string().optional().nullable(),
    scanUpdatedStatus: z.string().optional().nullable(),
}).transform(data => ({
    id: data.investigationId,
    patientId: String(data.patientId || ""),
    doctorId: data.doctorId,
    noteId: data.noteId,
    prescribedAt: data.prescribedAt,
    test: data.test,
    scans: data.scans,
    doctorPresUrl: data.doctorPresUrl,
    testUpdatedStatus: data.testUpdatedStatus,
    scanUpdatedStatus: data.scanUpdatedStatus,
}));

// ============ INVESTIGATION MODELS ============

export const InvestigationDataSchema = z.object({
    id: z.number().optional().nullable(),
    patientId: z.union([z.string(), z.number()]).optional().nullable().transform(val => String(val ?? "")),
    doctorId: z.number().optional().nullable(),
    noteId: z.number().optional().nullable(),
    prescribedAt: z.string().optional().nullable(),
    test: z.string().default(""),
    scans: z.string().default(""),
    doctorPresUrl: z.string().optional().nullable(),
    testUpdatedStatus: z.string().optional().nullable(),
    scanUpdatedStatus: z.string().optional().nullable(),
});

export type InvestigationData = z.infer<typeof InvestigationDataSchema>;
