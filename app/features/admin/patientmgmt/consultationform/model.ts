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
    meanTime: z.string().optional().nullable(), // API uses 'meanTime' instead of 'medIntakeTiming'
    tableName: z.string().optional().nullable(),
}).transform(data => ({
    id: data.presscriptionId ?? undefined,
    patientId: data.patientId ?? undefined,
    doctorId: data.doctorId ?? undefined,
    noteId: data.noteId ?? undefined,
    visitDate: undefined,
    medName: data.medName,
    medIntakeTiming: data.meanTime ?? "", //  medIntakeTiming
    dose: data.dose,
    frequency: data.frequency,
    duration: data.duration,
    instructions: data.instructions,
    url: data.url ?? undefined,
}));

export const PrescriptionDataSchema = z.object({
    id: z.number().nullable().optional(),
    patientId: z.union([z.string(), z.number()]).optional().transform(val => val ? String(val) : undefined),
    doctorId: z.number().optional(),
    noteId: z.number().optional(),
    visitDate: z.string().optional().nullable(),
    medName: z.string().default(""),
    medIntakeTiming: z.string().optional().nullable(),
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
    id: z.number().nullable().optional(),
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
    visitType: z.string().default("").nullable().transform(val => val ?? ""),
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
    consultationMode: z.string().optional().nullable().transform(val => val ?? ""),
    visitTime: z.string().optional().nullable().transform(val => val ?? ""),
    patientStatus: z.string().optional().nullable().transform(val => val ?? ""),
    test: z.string().optional().nullable().transform(val => val ?? ""),
    scans: z.string().optional().nullable().transform(val => val ?? ""),
    followUpInstructions: z.string().optional().nullable().transform(val => val ?? ""),
    followUpMode: z.string().optional().nullable().transform(val => val ?? ""),
    followUpUnit: z.string().optional().nullable().transform(val => val ?? ""),
    followUpValue: z.number().optional().nullable().transform(val => val ?? 0),
    paymentStatus: z.string().optional().nullable().transform(val => val ?? ""),
    paymentAmount: z.number().optional().nullable().transform(val => val ?? 0),
    prescriptions: z.array(PrescriptionDataSchema).default([]).nullable().transform(val => val ?? []),
    investigations: z.array(InvestigationDataSchema).default([]).nullable().transform(val => val ?? []),
    lmp: z.string().optional().nullable(),
    scanEdd: z.string().optional().nullable(),
    doctorSignature: z.string().optional().nullable(),
    doctorQualification: z.string().optional().nullable(),
    doctorRegistrationNo: z.string().optional().nullable(),
    name: z.string().optional().nullable(),
    age: z.number().optional().nullable(),
    phone: z.string().optional().nullable(),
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
        visitType: z.string().nullable().default("").transform(val => val ?? ""),
        // visitCategory: z.string().optional().nullable(),
        patientId: z.union([z.string(), z.number()]).optional().nullable().transform(val => val ? String(val) : ""),
        pregnancyId: z.number().optional().nullable(),
        doctorId: z.number().optional().nullable().transform(val => val ?? 0),
        patientStatus: z.string().optional().nullable(),
        doctorName: z.string().optional().nullable(),
        visitDate: z.string().nullable().default("").transform(val => val ?? ""),
        visitTime: z.string().optional().nullable(),
        consultationMode: z.string().optional().nullable(),
        test: z.string().optional().nullable(),
        scans: z.string().optional().nullable(),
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
        followUpInstructions: z.string().optional().nullable(),
        followUpMode: z.string().optional().nullable(),
        followUpUnit: z.string().optional().nullable(),
        followUpValue: z.number().optional().nullable(),
        tableName: z.string().optional().nullable(),
    }),
    prescriptions: z.array(PrescriptionApiSchema).default([]).nullable().transform(val => val ?? []),
    investigations: z.array(InvestigationApiSchema).default([]).nullable().transform(val => val ?? []),
    lmp: z.string().optional().nullable(),
    scanEdd: z.string().optional().nullable(),
    docSignature: z.string().optional().nullable(),
    docQualification: z.string().optional().nullable(),
    docRegistrationNo: z.string().optional().nullable(),
    name: z.string().optional().nullable(),
    age: z.number().optional().nullable(),
    phone: z.string().optional().nullable(),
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
        visitType: entity.visitType,
        patientId: entity.patientId,
        doctorId: entity.doctorId,
        doctorName: entity.doctorName,
        visitDate: entity.visitDate,
        consultationMode: entity.consultationMode || "",
        visitTime: entity.visitTime || "",
        patientStatus: entity.patientStatus || "",
        test: entity.test || apiResponse.investigations?.map(inv => inv.test).filter(Boolean).join(", ") || "",
        scans: entity.scans || apiResponse.investigations?.map(inv => inv.scans).filter(Boolean).join(", ") || "",
        symptoms: entity.symptoms,
        diagnosis: entity.diagnosis,
        complaints: entity.complaints,
        risks: entity.risks,
        planOfManagement: entity.planOfManagement,
        doctorPrivateNotes: entity.doctorPrivateNotes,
        // API uses 'followupDate' (lowercase 'u'), map to 'followUpDate'
        followUpDate: entity.followUpDate || entity.followupDate || "",
        status: entity.patientStatus || "",
        followUpInstructions: entity.followUpInstructions || "",
        followUpMode: entity.followUpMode || "",
        followUpUnit: entity.followUpUnit || "",
        followUpValue: entity.followUpValue || 0,
        paymentStatus: entity.paymentStatus || "",
        paymentAmount: entity.paymentAmount || 0,
        prescriptions: apiResponse.prescriptions,
        investigations: apiResponse.investigations,
        lmp: apiResponse.lmp || null,
        scanEdd: apiResponse.scanEdd || null,
        doctorSignature: apiResponse.docSignature || null,
        doctorQualification: apiResponse.docQualification || null,
        doctorRegistrationNo: apiResponse.docRegistrationNo || null,
        name: apiResponse.name || null,
        age: apiResponse.age || null,
        phone: apiResponse.phone || null,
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
    appointmentId: string | null;
    visitCategory: string;
    visitType: string;
    patientId: string;
    doctorId: number;
    visitDate: string;
    symptoms: string;
    diagnosis: string;
    complaints: string;
    risks: string;
    planOfManagement: string;
    doctorPrivateNotes: string;
    followUpDate?: string | null;
    visitTime: string;
    followUpInstructions: string;
    followUpMode: string;
    followUpUnit: string;
    followUpValue: number;
    paymentStatus: string;
    paymentAmount: number;
    patientStatus?: string;
    prescriptions: PrescriptionData[];
    investigations: InvestigationData[];
    apptId: string | null;
    completeAppt: boolean | null;
}

export interface UpdateConsultationRequest extends CreateConsultationRequest {
    // Same as create, but requires all IDs to be present
}