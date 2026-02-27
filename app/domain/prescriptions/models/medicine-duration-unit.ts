
import { z } from "zod";

export const MedicineDurationUnitOptionsSchema = z.object({
    value: z.string(),
    label: z.string(),
});

export type MedicineDurationUnitOption = z.infer<typeof MedicineDurationUnitOptionsSchema>;

export const medDurationUnitOptions: MedicineDurationUnitOption[] = [
    { value: "day", label: "Days" },
    { value: "week", label: "Weeks" },
    { value: "month", label: "Months" },
    { value: "year", label: "Years" },
];

export const medDurationUnitOptionsValueLabelMap = new Map<string, string>();
medDurationUnitOptions.forEach(option => {
    medDurationUnitOptionsValueLabelMap.set(option.value, option.label);
});
