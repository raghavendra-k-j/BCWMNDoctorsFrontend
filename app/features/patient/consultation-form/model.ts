import { z } from 'zod';

// ============ PRESCRIPTION API SCHEMA ============

const PrescriptionApiSchema = z.object({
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

// ============ INVESTIGATION API SCHEMA ============

const InvestigationApiSchema = z.object({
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

// ============ VISIT HISTORY ENTITY API SCHEMA ============

const VisitHistoryEntityApiSchema = z.object({
    visitHistoryId: z.number().optional().nullable(),
    visitId: z.number().optional().nullable(),
    appointmentId: z.number().optional().nullable(),
    visitCategory: z.string().default("").nullable(),
    patientId: z.union([z.string(), z.number()]).optional().nullable(),
    doctorId: z.number().optional().nullable(),
    doctorName: z.string().optional().nullable(),
    visitDate: z.string().default("").nullable(),
    symptoms: z.string().default("").nullable(),
    diagnosis: z.string().default("").nullable(),
    complaints: z.string().default("").nullable(),
    risks: z.string().default("").nullable(),
    planOfManagement: z.string().default("").nullable(),
    doctorPrivateNotes: z.string().default("").nullable(),
    followupDate: z.string().default("").nullable(),
}).transform(data => ({
    visitHistoryId: data.visitHistoryId ?? 0,
    visitId: data.visitId ?? 0,
    appointmentId: data.appointmentId ?? 0,
    visitCategory: data.visitCategory ?? "",
    patientId: String(data.patientId ?? ""),
    doctorId: data.doctorId ?? 0,
    doctorName: data.doctorName,
    visitDate: data.visitDate ?? "",
    symptoms: data.symptoms ?? "",
    diagnosis: data.diagnosis ?? "",
    complaints: data.complaints ?? "",
    risks: data.risks ?? "",
    planOfManagement: data.planOfManagement ?? "",
    doctorPrivateNotes: data.doctorPrivateNotes ?? "",
    followUpDate: data.followupDate ?? "",
}));

// ============ API RESPONSE SCHEMA ============

const ConsultationApiResponseSchema = z.object({
    visitHistoryEntity: VisitHistoryEntityApiSchema,
    prescriptions: z.array(PrescriptionApiSchema).default([]),
    investigations: z.array(InvestigationApiSchema).default([]),
});

// ============ CONSULTATION RECORD MODEL ============

export const ConsultationRecordSchema = z.object({
    visitHistoryId: z.number().optional().nullable().transform(val => val ?? 0),
    visitId: z.number().optional().nullable().transform(val => val ?? 0),
    appointmentId: z.number().optional().nullable().transform(val => val ?? 0),
    visitCategory: z.string().default("").nullable().transform(val => val ?? ""),
    patientId: z.union([z.string(), z.number()]).optional().nullable().transform(val => String(val ?? "")),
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
    prescriptions: z.array(PrescriptionDataSchema).default([]).nullable().transform(val => val ?? []),
    investigations: z.array(InvestigationDataSchema).default([]).nullable().transform(val => val ?? []),
});

export type ConsultationRecord = z.infer<typeof ConsultationRecordSchema>;

/**
 * Parse consultation list response - handles paginated, array, and single object responses
 */
export function parseConsultationList(apiResponse: any): ConsultationRecord[] {
    // Handle paginated response (e.g., { content: [], page: 0, size: 10, ... })
    if (apiResponse && typeof apiResponse === 'object' && 'content' in apiResponse) {
        const content = apiResponse.content;
        if (!Array.isArray(content) || content.length === 0) {
            return [];
        }
        return content.map((item: any) => parseConsultationItem(item));
    }

    // If it's an array, parse each item
    if (Array.isArray(apiResponse)) {
        return apiResponse.map(item => parseConsultationItem(item));
    }

    // Single object - parse as single item
    if (apiResponse && typeof apiResponse === 'object') {
        return [parseConsultationItem(apiResponse)];
    }

    // Fallback - empty array
    return [];
}

/**
 * Parse a single consultation item - handles both nested and flat structures
 */
function parseConsultationItem(item: any): ConsultationRecord {
    console.log("Parsing consultation item:", item);
    // Check if item has visitHistoryEntity wrapper (detail endpoint format)
    if (item.visitHistoryEntity) {
        console.log("Found visitHistoryEntity, using ConsultationApiResponseSchema");
        try {
            const parsed = ConsultationApiResponseSchema.parse(item);
            console.log("Parsed result:", parsed);
            return {
                ...parsed.visitHistoryEntity,
                prescriptions: parsed.prescriptions,
                investigations: parsed.investigations,
            };
        } catch (e) {
            console.error("Zod parsing error:", e);
            throw e;
        }
    }

    console.log("Using flat structure parsing");
    // Otherwise it's a flat object (list endpoint format)
    // Need to handle the flat structure with followupDate
    const flatItem = {
        ...item,
        followUpDate: item.followUpDate || item.followupDate || "",
    };
    return ConsultationRecordSchema.parse(flatItem);
}