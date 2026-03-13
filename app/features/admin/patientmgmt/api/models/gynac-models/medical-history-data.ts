import { z } from "zod";

export const MedicalHistoryDataSchema = z.object({
    medicalHistoryDataId: z.number().nullish(),
    facilityId: z.number().nullish(),
    branchId: z.number().nullish(),
    patientId: z.string().optional(),
    visitId: z.number().nullish(),
    visitType: z.string().nullish(),
    pregnancyNo: z.number().nullish(),
    medicalHistoryMasterId: z.number().nullish(),
    category: z.string().nullish(),
    name: z.string().nullish(),
    meddSelectedOption: z.string().nullish(),
    meddIsRisk: z.boolean().optional()
});
export type MedicalHistoryData = z.infer<typeof MedicalHistoryDataSchema>;
