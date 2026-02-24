import { z } from "zod";
import { MedicalHistoryCategory, MedicalHistoryCategorySchema } from "./med-history-category";
import { MedicalHistoryInputTypeSchema } from "./med-history-input-type";


export const MedicalHistoryOptionsSchema = z.preprocess((val) => {
    if (Array.isArray(val)) return val;
    if (!val || typeof val !== 'string') return [];
    return val.split(',').map(opt => opt.trim()).filter(Boolean);
}, z.array(z.string()))
    .catch([])
    .default([]);
export const DisplayDefaultSchema = z.preprocess((val) => {
    if (val === "Yes") return true;
    if (val === "No") return false;
    return false;
}, z.boolean());




export const MedicalHistoryMasterSchema = z.object({
    medicalHistoryMasterId: z.coerce.string(),
    category: MedicalHistoryCategorySchema,
    name: z.string(),
    inputType: MedicalHistoryInputTypeSchema,
    options: MedicalHistoryOptionsSchema,
    displayDefault: DisplayDefaultSchema,
    displayOrder: z.coerce.number(),
    isActive: z.coerce.boolean(),
});

export type MedicalHistoryMaster = z.infer<typeof MedicalHistoryMasterSchema>;

export function isNoDataItem(master: MedicalHistoryMaster, category: MedicalHistoryCategory): boolean {
    return master.name === category.noDataName;
}

export function filterNoDataItems(masters: MedicalHistoryMaster[], category: MedicalHistoryCategory): MedicalHistoryMaster[] {
    return masters.filter(master => !isNoDataItem(master, category));
}

export function findNoDataItem(masters: MedicalHistoryMaster[], category: MedicalHistoryCategory): MedicalHistoryMaster | undefined {
    return masters.find(master => isNoDataItem(master, category));
}