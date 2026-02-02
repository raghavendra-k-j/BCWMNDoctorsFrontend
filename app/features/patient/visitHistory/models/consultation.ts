import { z } from 'zod';
import { PrescriptionApiSchema, PrescriptionDataSchema } from './prescription';
import { InvestigationApiSchema, InvestigationDataSchema } from './investigation';
import { VisitHistoryEntityApiSchema } from './visit-entity';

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
