import { VisitInternalCategory } from "@/domain/appt/models/visit-internal-category";
import { z } from "zod";

// TODO: ask backend developer to fix the typo "presscriptionId" -> "prescriptionId"
export const PrescriptionDetailsSchema = z.object({
    presscriptionId: z.coerce.string().optional(), // API typo - keeps three 's' to match backend
    prescriptionId: z.coerce.string().optional(), // Fallback if typo is fixed
    doctorId: z.coerce.string().nullable(),
    patientId: z.coerce.string().nullable(),
    visitId: z.coerce.string().nullable(),
    visitType: z.string().transform((val) => VisitInternalCategory.requireFromMedicalHistoryInternalValue(val)),
    isCurrentMedication: z.boolean(),
    medName: z.string(),
    dose: z.string().nullable(),
    frequency: z.string().nullable(),
    duration: z.string().nullable(),
    instructions: z.string().nullable(),
    meanTime: z.string().nullable(),
}).transform((data) => ({
    prescriptionId: data.prescriptionId || data.presscriptionId || null,
    doctorId: data.doctorId,
    patientId: data.patientId,
    visitId: data.visitId,
    visitType: data.visitType,
    isCurrentMedication: data.isCurrentMedication,
    medName: data.medName,
    dose: data.dose,
    frequency: data.frequency,
    duration: data.duration,
    instructions: data.instructions,
    meanTime: data.meanTime,
}));
export type PrescriptionDetails = z.infer<typeof PrescriptionDetailsSchema>;


export const PrescriptionDetailsSaveReqSchema = z.object({
    id: z.coerce.string().nullable(),
    doctorId: z.coerce.string().nullable(),
    patientId: z.coerce.string().nullable(),
    visitId: z.coerce.string().nullable(),
    visitType: z.string(),
    isCurrentMedication: z.boolean(),
    medName: z.string(),
    dose: z.string().nullable(),
    frequency: z.string().nullable(),
    duration: z.string().nullable(),
    instructions: z.string().nullable(),
    meanTime: z.string().nullable(),
});
export type PrescriptionDetailsSaveReq = z.infer<typeof PrescriptionDetailsSaveReqSchema>;



export const PrescriptionUpsertPolicySchema = z.object({
    medicineNameMinLength: z.number(),
    medicineNameMaxLength: z.number(),
    doseMaxLength: z.number(),
    timeMaxLength: z.number(),
    frequencyMaxLength: z.number(),
    durationMaxLength: z.number(),
    instructionsMaxLength: z.number(),
});
export type PrescriptionUpsertPolicy = z.infer<typeof PrescriptionUpsertPolicySchema>;

//#region Visit Summary Models
export const VisitCurrentMedicationsSummarySchema = z.object({
    visitId: z.coerce.string(),
    visitNo: z.coerce.number(),
    visitDate: z.coerce.date(),
    medicationsCount: z.coerce.number(),
});
export type VisitCurrentMedicationsSummary = z.infer<typeof VisitCurrentMedicationsSummarySchema>;
//#endregion
