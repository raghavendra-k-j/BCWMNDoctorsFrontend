
import { z } from "zod";

export const MedicineDurationUnitOptionsSchema = z.object({
    value: z.string(),
    label: z.string(),
});

export type MedicineDurationUnitOption = z.infer<typeof MedicineDurationUnitOptionsSchema>;

export const medDurationUnitOptions: MedicineDurationUnitOption[] = [
    { value: "Days", label: "Days" },
    { value: "Weeks", label: "Weeks" },
    { value: "Months", label: "Months" },
    { value: "Years", label: "Years" },
];

export const medDurationUnitOptionsValueLabelMap = new Map<string, string>();
medDurationUnitOptions.forEach(option => {
    medDurationUnitOptionsValueLabelMap.set(option.value, option.label);
});
