import { z } from 'zod';

// ============ VISIT HISTORY ENTITY API SCHEMA ============

export const VisitHistoryEntityApiSchema = z.object({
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
