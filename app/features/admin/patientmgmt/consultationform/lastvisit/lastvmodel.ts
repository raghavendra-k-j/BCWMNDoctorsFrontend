import { z } from 'zod';

// ============ INVESTIGATION MODEL ============

export const InvestigationSchema = z.object({
    investigationId: z.number(),
    test: z.string().nullable(),
    scans: z.string().nullable(),
    prescribedAt: z.string().nullable(),
    testUpdatedStatus: z.string().nullable(),
    scanUpdatedStatus: z.string().nullable(),
});

export type Investigation = z.infer<typeof InvestigationSchema>;

// ============ PRESCRIPTION MODEL ============

export const PrescriptionSchema = z.object({
    presscriptionId: z.number().optional().nullable(),
    medName: z.string().nullable(),
    dose: z.string().nullable(),
    frequency: z.string().nullable(),
    duration: z.string().nullable(),
    instructions: z.string().nullable(),
    mealTime: z.string().optional().nullable(),
});

export type Prescription = z.infer<typeof PrescriptionSchema>;

// ============ VISIT HISTORY ENTITY MODEL ============

export const VisitHistoryEntitySchema = z.object({
    visitHistoryId: z.number().optional().nullable(),
    visitId: z.number().nullable(),
    visitDate: z.string().nullable(),
    complaints: z.string().nullable(),
    symptoms: z.string().nullable(),
    diagnosis: z.string().nullable(),
    risks: z.string().nullable(),
    planOfManagement: z.string().nullable(),
    doctorPrivateNotes: z.string().nullable(),
});

export type VisitHistoryEntity = z.infer<typeof VisitHistoryEntitySchema>;

// ============ LAST VISIT DATA MODEL ============

export interface LastVisitData {
    visitDate: string | null;
    visitId: number | null;
    complaints: string | null;
    symptoms: string | null;
    diagnosis: string | null;
    risks: string | null;
    planOfManagement: string | null;
    doctorPrivateNotes: string | null;
    tests?: string | null;
    scans?: string | null;
}

// ============ API RESPONSE MODEL ============

export const LastVisitApiResponseSchema = z.object({
    visitHistoryEntity: VisitHistoryEntitySchema,
    prescriptions: z.array(PrescriptionSchema).default([]),
    investigations: z.array(InvestigationSchema).default([]),
});

export type LastVisitApiResponse = z.infer<typeof LastVisitApiResponseSchema>;

// ============ TRANSFORM FUNCTION ============

/**
 * Transform API response to LastVisitData format
 */
export function parseLastVisitResponse(apiResponse: LastVisitApiResponse): LastVisitData {
    const visitData = apiResponse.visitHistoryEntity || apiResponse;
    const investigations = apiResponse.investigations || [];
    
    // Extract test and scans from first investigation (if exists)
    const firstInvestigation = investigations.length > 0 ? investigations[0] : null;
    
    return {
        visitDate: visitData.visitDate,
        visitId: visitData.visitId,
        complaints: visitData.complaints,
        symptoms: visitData.symptoms,
        diagnosis: visitData.diagnosis,
        risks: visitData.risks,
        planOfManagement: visitData.planOfManagement,
        doctorPrivateNotes: visitData.doctorPrivateNotes,
        tests: firstInvestigation?.test,
        scans: firstInvestigation?.scans,
    };
}