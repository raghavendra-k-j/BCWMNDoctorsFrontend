import { z } from 'zod';

// ============ PRESCRIPTION MODELS ============

// Raw API response schema for prescriptions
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
    medIntakeTiming: z.string().optional().nullable(), // API uses 'meanTime' instead of 'medIntakeTiming'
    tableName: z.string().optional().nullable(),
}).transform(data => ({
    id: data.presscriptionId ?? undefined,
    patientId: data.patientId ?? undefined,
    doctorId: data.doctorId ?? undefined,
    noteId: data.noteId ?? undefined,
    visitDate: undefined,
    medName: data.medName,
    medIntakeTiming: data.medIntakeTiming ?? "", //  medIntakeTiming
    dose: data.dose,
    frequency: data.frequency,
    duration: data.duration,
    instructions: data.instructions,
    url: data.url ?? undefined,
}));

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

// ============ INVESTIGATION MODELS ============

// Raw API response schema for investigations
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

// ============ CONSULTATION MODELS ============

export const ConsultationRecordSchema = z.object({
    visitHistoryId: z.number().optional().nullable().transform(val => val ?? 0),
    visitId: z.number().optional().nullable().transform(val => val ?? 0),
    appointmentId: z.number().optional().nullable().transform(val => val ?? 0),
    visitCategory: z.string().default("").nullable().transform(val => val ?? ""),
    patientId: z.union([z.string(), z.number()]).optional().nullable().transform(val => val ? String(val) : ""),
    doctorId: z.number().optional().nullable().transform(val => val ?? 0),
    doctorName: z.string().optional().nullable(),
    visitDate: z.string().default("").nullable().transform(val => val ?? ""),
    symptoms: z.string().default("").nullable().transform(val => val ?? ""),
    diagnosis: z.string().default("").nullable().transform(val => val ?? ""),
    complaints: z.string().default("").nullable().transform(val => val ?? ""),
    risks: z.string().default("").nullable().transform(val => val ?? ""),
    planOfManagement: z.string().default("").nullable().transform(val => val ?? ""),
    doctorPrivateNotes: z.string().default("").nullable().transform(val => val ?? ""),
    followUpDate: z.string().default("").nullable().transform(val => val ?? ""),
    status: z.string().optional().nullable().transform(val => val ?? ""), // Mapped from visitPatientStatus
    prescriptions: z.array(PrescriptionDataSchema).default([]).nullable().transform(val => val ?? []),
    investigations: z.array(InvestigationDataSchema).default([]).nullable().transform(val => val ?? []),
});

export type ConsultationRecord = z.infer<typeof ConsultationRecordSchema>;

// ============ APPOINTMENT MODELS ============

export const AppointmentDetailsSchema = z.object({
    appointmentId: z.number(),
    patientId: z.string(),
    optDate: z.string(),
    status: z.string(),
    startTime: z.string(),
    consultationType: z.string(),
    amount: z.number(),
    paymentStatus: z.string(),
});

export type AppointmentDetails = z.infer<typeof AppointmentDetailsSchema>;

// ============ API RESPONSE MODELS ============

// API 4 returns nested structure
export const ConsultationDetailResponseSchema = z.object({
    visitHistoryEntity: z.object({
        createdAt: z.string().optional().nullable(),
        updatedAt: z.string().optional().nullable(),
        createdBy: z.number().optional().nullable(),
        updatedBy: z.number().optional().nullable(),
        id: z.number().optional().nullable(),
        visitHistoryId: z.number().optional().nullable(),
        branchId: z.number().optional().nullable(),
        visitId: z.number().optional().nullable().transform(val => val ?? 0),
        appointmentId: z.number().optional().nullable().transform(val => val ?? 0),
        visitCategory: z.string().nullable().default("").transform(val => val ?? ""),
        // visitCategory: z.string().optional().nullable(),
        patientId: z.union([z.string(), z.number()]).optional().nullable().transform(val => val ? String(val) : ""),
        pregnancyId: z.number().optional().nullable(),
        doctorId: z.number().optional().nullable().transform(val => val ?? 0),
        visitPatientStatus: z.string().optional().nullable(),
        doctorName: z.string().optional().nullable(),
        visitDate: z.string().nullable().default("").transform(val => val ?? ""),
        symptoms: z.string().nullable().default("").transform(val => val ?? ""),
        diagnosis: z.string().nullable().default("").transform(val => val ?? ""),
        complaints: z.string().nullable().default("").transform(val => val ?? ""),
        risks: z.string().nullable().default("").transform(val => val ?? ""),
        planOfManagement: z.string().nullable().default("").transform(val => val ?? ""),
        doctorPrivateNotes: z.string().nullable().default("").transform(val => val ?? ""),
        followUpDate: z.string().optional().nullable(), // Will be mapped below
        followupDate: z.string().optional().nullable(), // API uses lowercase 'u'
        paymentAmount: z.number().optional().nullable(),
        paymentStatus: z.string().optional().nullable(),
        tableName: z.string().optional().nullable(),
    }),
    prescriptions: z.array(PrescriptionApiSchema).default([]).nullable().transform(val => val ?? []),
    investigations: z.array(InvestigationApiSchema).default([]).nullable().transform(val => val ?? []),
});

export type ConsultationDetailResponse = z.infer<typeof ConsultationDetailResponseSchema>;

// ============ TRANSFORM FUNCTIONS ============

/**
 * Transform API response from consultation detail endpoint to ConsultationRecord
 */
export function parseConsultationDetail(apiResponse: ConsultationDetailResponse): ConsultationRecord {
    const entity = apiResponse.visitHistoryEntity;

    return {
        visitHistoryId: entity.id || entity.visitHistoryId || 0,
        visitId: entity.visitId,
        appointmentId: entity.appointmentId,
        visitCategory: entity.visitCategory,
        patientId: entity.patientId,
        doctorId: entity.doctorId,
        doctorName: entity.doctorName,
        visitDate: entity.visitDate,
        symptoms: entity.symptoms,
        diagnosis: entity.diagnosis,
        complaints: entity.complaints,
        risks: entity.risks,
        planOfManagement: entity.planOfManagement,
        doctorPrivateNotes: entity.doctorPrivateNotes,
        // API uses 'followupDate' (lowercase 'u'), map to 'followUpDate'
        followUpDate: entity.followUpDate || entity.followupDate || "",
        status: entity.visitPatientStatus || "",
        prescriptions: apiResponse.prescriptions,
        investigations: apiResponse.investigations,
    };
}

/**
 * Parse consultation list response - handles array, paginated response, and single object
 */
export function parseConsultationList(apiResponse: any): ConsultationRecord[] {
    // Handle paginated response: {"content": [], "page": 0, "size": 10, ...}
    if (apiResponse && typeof apiResponse === 'object' && 'content' in apiResponse) {
        const content = apiResponse.content;
        if (Array.isArray(content)) {
            // Return empty array if content is empty
            if (content.length === 0) {
                return [];
            }
            return content.map(item => ConsultationRecordSchema.parse(item));
        }
    }

    // Handle direct array response
    if (Array.isArray(apiResponse)) {
        return apiResponse.map(item => ConsultationRecordSchema.parse(item));
    }

    // Handle single object response (wrap in array)
    return [ConsultationRecordSchema.parse(apiResponse)];
}

// ============ REQUEST MODELS ============

export interface CreateConsultationRequest {
    visitHistoryId: number;
    visitId: number;
    appointmentId: number | null;
    visitCategory: string;
    patientId: string;
    doctorId: number;
    visitDate: string;
    symptoms: string;
    diagnosis: string;
    complaints: string;
    risks: string;
    planOfManagement: string;
    doctorPrivateNotes: string;
    followUpDate: string;
    visitPatientStatus?: string;
    prescriptions: PrescriptionData[];
    investigations: InvestigationData[];
}

export interface UpdateConsultationRequest extends CreateConsultationRequest {
    // Same as create, but requires all IDs to be present
}