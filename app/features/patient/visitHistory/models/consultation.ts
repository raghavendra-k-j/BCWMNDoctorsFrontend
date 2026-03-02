import { z } from 'zod';
import { PrescriptionApiSchema, PrescriptionDataSchema } from './prescription';
import { InvestigationApiSchema, InvestigationDataSchema } from './investigation';
import { VisitHistoryEntityApiSchema } from './visit-entity';

// ============ API RESPONSE SCHEMA ============

const ConsultationApiResponseSchema = z.object({
    visitHistoryEntity: VisitHistoryEntityApiSchema,
    prescriptions: z.array(PrescriptionApiSchema).default([]),
    investigations: z.array(InvestigationApiSchema).default([]),
    lmp: z.string().optional().nullable(),
    scanEdd: z.string().optional().nullable(),
    docSignature: z.string().optional().nullable(),
    docQualification: z.string().optional().nullable(),
    docRegistrationNo: z.string().optional().nullable(),
    name: z.string().optional().nullable(),
    age: z.number().optional().nullable(),
    phone: z.string().optional().nullable(),
});

// ============ CONSULTATION RECORD MODEL ============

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
    // Check if item has visitHistoryEntity wrapper (detail endpoint format)
    if (item.visitHistoryEntity) {
        try {
            const parsed = ConsultationApiResponseSchema.parse(item);
            const entity = parsed.visitHistoryEntity;
            return {
                ...entity,
                prescriptions: parsed.prescriptions,
                investigations: parsed.investigations,
                test: entity.test || parsed.investigations?.map(inv => inv.test).filter(Boolean).join(", ") || "",
                scans: entity.scans || parsed.investigations?.map(inv => inv.scans).filter(Boolean).join(", ") || "",
                lmp: parsed.lmp || null,
                scanEdd: parsed.scanEdd || null,
                doctorSignature: parsed.docSignature || null,
                doctorQualification: parsed.docQualification || null,
                doctorRegistrationNo: parsed.docRegistrationNo || null,
                name: parsed.name || null,
                age: parsed.age || null,
                phone: parsed.phone || null,
            };
        } catch (e) {
            console.error("Zod parsing error in nested structure:", e);
            throw e;
        }
    }

    // Otherwise it's a flat object (list endpoint format)
    try {
        const parsed = ConsultationRecordSchema.parse(item);
        return {
            ...parsed,
            visitTime: item.visitTime || item.visit_time || parsed.visitTime || "",
            followUpDate: item.followUpDate || item.followupDate || "",
            status: item.patientStatus || item.status || "",
            test: item.test || "",
            scans: item.scans || "",
            lmp: item.lmp || null,
            scanEdd: item.scanEdd || null,
            doctorSignature: item.docSignature || null,
            doctorQualification: item.docQualification || null,
            doctorRegistrationNo: item.docRegistrationNo || null,
            name: item.name || null,
            age: item.age || null,
            phone: item.phone || item.mobile || null,
        };
    } catch (e) {
        console.error("Zod parsing error in flat structure:", e);
        throw e;
    }
}
