import { z } from "zod";

export enum MedicalHistoryInputType {
  SINGLE_SELECT = "Single Select",
  MULTI_SELECT = "Multi Select",
  FREE_TEXT = "Free Text",
}

export enum MedicalHistoryCatory {
    PAST_MEDICAL_HISTORY = "Past Medical History",
    FAMILY_HISTORY = "Family History",
    SURGICAL_HISTORY = "Surgical History",
    PERSONAL_HISTORY = "Personal History",
    DRUG_ALLERGIES = "Drug Allergies",
}

export const medicalHistoryMasterSchema = z.object({
  medicalHistoryMasterId: z.coerce.string(),
  category: z.enum(MedicalHistoryCatory),
  name: z.string(),
  inputType: z.enum(MedicalHistoryInputType),
  options: z.string().nullable().optional().transform((val) => {
    if (!val) return [];
    return val.split(",").map((item) => item.trim());
  }),
  displayDefault: z.string().nullable().optional().transform((val) => {
    if (val && val.trim().toLowerCase() === "yes") {
      return true;
    }
    return false;
  }),
  displayOrder: z.number(),
});

export type MedicalHistoryMaster = z.infer<typeof medicalHistoryMasterSchema>;