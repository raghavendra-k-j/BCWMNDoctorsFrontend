import z from "zod";

export enum MedicalHistoryInputType {
    SINGLE_SELECT = "SINGLE_SELECT",
    MULTI_SELECT = "MULTI_SELECT",
    FREE_TEXT = "FREE_TEXT",
}

export const MedicalHistoryInputTypeSchema = z.enum(MedicalHistoryInputType);