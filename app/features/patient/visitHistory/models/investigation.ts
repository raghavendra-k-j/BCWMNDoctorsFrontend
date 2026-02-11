import { z } from 'zod';

// ============ INVESTIGATION API SCHEMA ============

export const InvestigationApiSchema = z.object({
    createdAt: z.string().optional().nullable(),
    updatedAt: z.string().optional().nullable(),
    createdBy: z.number().optional().nullable(),
    updatedBy: z.number().optional().nullable(),
    investigationId: z.number().optional().nullable(),
    branchId: z.number().optional().nullable(),
    doctorId: z.number().optional().nullable(),
    patientId: z.union([z.string(), z.number()]).optional().nullable().transform(val => val ? String(val) : undefined),
    visitId: z.number().optional().nullable(),
    visitType: z.string().optional().nullable(),
    noteId: z.number().optional().nullable(),
    prescribedAt: z.string().optional().nullable(),
    test: z.string().nullable().default("").transform(val => val ?? ""),
    scans: z.string().nullable().default("").transform(val => val ?? ""),
    doctorPresUrl: z.string().optional().nullable(),
    testUpdatedStatus: z.string().optional().nullable(),
    scanUpdatedStatus: z.string().optional().nullable(),
    tableName: z.string().optional().nullable(),
}).transform(data => ({
    id: data.investigationId ?? undefined,
    patientId: data.patientId ?? undefined,
    doctorId: data.doctorId ?? undefined,
    noteId: data.noteId ?? undefined,
    prescribedAt: data.prescribedAt ?? undefined,
    test: data.test,
    scans: data.scans,
    doctorPresUrl: data.doctorPresUrl ?? undefined,
    testUpdatedStatus: data.testUpdatedStatus ?? undefined,
    scanUpdatedStatus: data.scanUpdatedStatus ?? undefined,
}));

// ============ INVESTIGATION MODELS ============

export const InvestigationDataSchema = z.object({
    id: z.number().optional(),
    patientId: z.union([z.string(), z.number()]).optional().transform(val => val ? String(val) : undefined),
    doctorId: z.number().optional(),
    noteId: z.number().optional(),
    prescribedAt: z.string().optional().nullable(),
    test: z.string().default(""),
    scans: z.string().default(""),
    doctorPresUrl: z.string().optional().nullable(),
    testUpdatedStatus: z.string().optional().nullable(),
    scanUpdatedStatus: z.string().optional().nullable(),
});

export type InvestigationData = z.infer<typeof InvestigationDataSchema>;
