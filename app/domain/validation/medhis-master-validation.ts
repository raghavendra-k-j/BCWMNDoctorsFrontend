import { z } from "zod";
import { MedicalHistoryCategory, MedicalHistoryInputType } from "../admin/medical-history-master/models";
import {
    MEDHIS_DISPLAY_NAME_MAX_LENGTH,
    MEDHIS_DISPLAY_NAME_MIN_LENGTH,
    MEDHIS_DISPLAY_ORDER_MAX,
    MEDHIS_DISPLAY_ORDER_MIN,
    MEDHIS_OPTION_LABEL_MAX_LENGTH
} from "../common/const/medhis-master-const";

export const MedicalHistoryMasterSchema = z.object({
    id: z.string().optional(),
    category: z.nativeEnum(MedicalHistoryCategory),
    displayName: z.string()
        .min(MEDHIS_DISPLAY_NAME_MIN_LENGTH, "Display name is required")
        .max(MEDHIS_DISPLAY_NAME_MAX_LENGTH, `Display name cannot exceed ${MEDHIS_DISPLAY_NAME_MAX_LENGTH} characters`)
        .trim(),
    inputType: z.nativeEnum(MedicalHistoryInputType),
    options: z.string().optional(),
    displayDefault: z.boolean().default(false),
    displayOrder: z.coerce.number()
        .int("Display order must be a whole number (no decimals)")
        .positive("Display order must be specific positive number")
        .min(MEDHIS_DISPLAY_ORDER_MIN, `Order must be at least ${MEDHIS_DISPLAY_ORDER_MIN}`)
        .max(MEDHIS_DISPLAY_ORDER_MAX, `Order cannot exceed ${MEDHIS_DISPLAY_ORDER_MAX}`),
    active: z.boolean().default(true),
}).refine((data) => {
    if ((data.inputType === MedicalHistoryInputType.SINGLE_SELECT || 
         data.inputType === MedicalHistoryInputType.MULTI_SELECT) && 
        (!data.options || data.options.trim().length === 0)) {
        return false;
    }
    return true;
}, {
    message: "Options are required for select input types",
    path: ["options"]
});

export type MedicalHistoryMasterFormValues = z.infer<typeof MedicalHistoryMasterSchema>;
